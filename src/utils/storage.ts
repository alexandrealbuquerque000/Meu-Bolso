import type { BackupPayload, Entry } from '../types';

export const STORAGE_KEY = 'meu_bolso_simples_v1';
export const THEME_KEY = 'meu_bolso_tema_v1';
export const IDB_NAME = 'MeuBolsoCofreLocal';
export const IDB_STORE = 'backup_store';
export const IDB_HANDLES_STORE = 'file_handles';
export const OPFS_FILE_NAME = 'meu-bolso-cofre-automatico.json';
export const AUTO_BACKUP_FILENAME = 'meu-bolso-backup-automatico.json';


const CATEGORIAS_VALIDAS = new Set([
  'salario', 'casa', 'mercado', 'comida', 'transporte', 'saude',
  'lazer', 'investimentos', 'outros',
]);

/**
 * Valida e saneia um backup importado/carregado antes de ele virar estado.
 * Backup adulterado ou de outra versão não pode quebrar os cálculos nem
 * apagar os dados atuais: lançamento inválido é descartado, valor é
 * arredondado em centavos e data precisa ser AAAA-MM-DD real.
 * Devolve null quando o arquivo não é um backup reconhecível.
 */
export function validarBackup(valor: unknown): BackupPayload | null {
  if (!valor || typeof valor !== 'object') return null;
  const bruto = valor as Record<string, unknown>;
  if (!Array.isArray(bruto.entries)) return null;
  const ids = new Set<string>();
  const entries: Entry[] = [];
  for (const item of bruto.entries) {
    if (!item || typeof item !== 'object') continue;
    const e = item as Record<string, unknown>;
    const amount = typeof e.amount === 'number' ? e.amount : Number(e.amount);
    const date = typeof e.date === 'string' ? e.date : '';
    const [ano, mes, dia] = date.split('-').map(Number);
    const dataReal = /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      mes >= 1 && mes <= 12 && dia >= 1 &&
      dia <= new Date(ano, mes, 0).getDate();
    if (
      (e.type !== 'income' && e.type !== 'expense') ||
      !Number.isFinite(amount) || amount < 0 || !dataReal ||
      typeof e.description !== 'string'
    ) continue;
    let id = typeof e.id === 'string' && e.id ? e.id : `importado_${entries.length + 1}`;
    while (ids.has(id)) id = `${id}_copia`;
    ids.add(id);
    entries.push({
      id,
      type: e.type,
      amount: Math.round(amount * 100) / 100,
      description: e.description.slice(0, 200),
      category: typeof e.category === 'string' && CATEGORIAS_VALIDAS.has(e.category)
        ? e.category
        : e.type === 'income' ? 'salario' : 'outros',
      paymentMethod: e.paymentMethod === 'credit' ? 'credit' : 'cash',
      installmentGroupId: typeof e.installmentGroupId === 'string' ? e.installmentGroupId : null,
      installmentCurrent: Number.isInteger(e.installmentCurrent) ? Number(e.installmentCurrent) : 1,
      installmentTotal: Number.isInteger(e.installmentTotal) ? Number(e.installmentTotal) : 1,
      date,
      paid: Boolean(e.paid),
      fixed: Boolean(e.fixed),
    });
  }
  return {
    app: typeof bruto.app === 'string' ? bruto.app : 'Meu Bolso Simples',
    updatedAt: typeof bruto.updatedAt === 'string' ? bruto.updatedAt : undefined,
    exportedAt: typeof bruto.exportedAt === 'string' ? bruto.exportedAt : undefined,
    entries,
    isDemo: Boolean(bruto.isDemo),
  };
}

export const isInIframe = (() => {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

export interface FileSystemPermissionHandle {
  name: string;
  queryPermission(desc: { mode: 'read' | 'readwrite' }): Promise<PermissionState>;
  requestPermission(desc: { mode: 'read' | 'readwrite' }): Promise<PermissionState>;
}

export interface FileWritableLike {
  write(data: string): Promise<void>;
  close(): Promise<void>;
}

export interface FileHandleLike extends FileSystemPermissionHandle {
  getFile(): Promise<File>;
  createWritable(options?: { keepExistingData?: boolean }): Promise<FileWritableLike>;
}

export interface DirectoryHandleLike extends FileSystemPermissionHandle {
  getFileHandle(name: string, options?: { create?: boolean }): Promise<FileHandleLike>;
}

export interface SavedHandleRecord {
  handle: FileHandleLike | DirectoryHandleLike;
  kind: 'dir' | 'file';
}

export interface LinkedHandlesState {
  linkedFileHandle: FileHandleLike | null;
  linkedDirHandle: DirectoryHandleLike | null;
}

// Camada SafeStorage: evita quebra por SecurityError no sandbox do Google Sites
export const SafeStorage = (() => {
  const memoryMap = new Map<string, string>();
  let localAvailable = false;
  try {
    if (typeof window === 'undefined') throw new Error('sem janela');
    const testKey = '__mb_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    localAvailable = true;
  } catch {
    localAvailable = false;
  }

  return {
    isPersistent: localAvailable,
    getItem(key: string): string | null {
      try {
        if (localAvailable) {
          const v = window.localStorage.getItem(key);
          if (v !== null) return v;
        }
      } catch {
        // Fallback em memória
      }
      return memoryMap.has(key) ? memoryMap.get(key)! : null;
    },
    setItem(key: string, value: string): boolean {
      memoryMap.set(key, String(value));
      try {
        if (localAvailable) {
          window.localStorage.setItem(key, String(value));
          return true;
        }
      } catch {
        // Fallback em memória
      }
      return false;
    },
    removeItem(key: string): void {
      memoryMap.delete(key);
      try {
        if (localAvailable) {
          window.localStorage.removeItem(key);
        }
      } catch {
        // Silencioso
      }
    },
    clearAppKeys(exceptKey: string): void {
      for (const k of Array.from(memoryMap.keys())) {
        if (k.startsWith('meu_bolso_') && k !== exceptKey) memoryMap.delete(k);
      }
      try {
        if (localAvailable) {
          Object.keys(window.localStorage).forEach((k) => {
            if (k.startsWith('meu_bolso_') && k !== exceptKey) {
              window.localStorage.removeItem(k);
            }
          });
        }
      } catch {
        // Silencioso
      }
    },
  };
})();

// Salva silenciosamente no Origin Private File System (OPFS)
export async function saveToSilentOPFS(payload: BackupPayload): Promise<boolean> {
  try {
    if (navigator.storage && navigator.storage.getDirectory) {
      const root = await navigator.storage.getDirectory();
      const fileHandle = await root.getFileHandle(OPFS_FILE_NAME, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(JSON.stringify(payload, null, 2));
      await writable.close();
      return true;
    }
  } catch {
    // Fallback silencioso
  }
  return false;
}

export async function loadFromSilentOPFS(): Promise<BackupPayload | null> {
  try {
    if (navigator.storage && navigator.storage.getDirectory) {
      const root = await navigator.storage.getDirectory();
      const fileHandle = await root.getFileHandle(OPFS_FILE_NAME);
      const file = await fileHandle.getFile();
      const text = await file.text();
      return validarBackup(JSON.parse(text));
    }
  } catch {
    return null;
  }
  return null;
}

export async function clearSilentOPFS(): Promise<void> {
  try {
    if (navigator.storage && navigator.storage.getDirectory) {
      const root = await navigator.storage.getDirectory();
      await root.removeEntry(OPFS_FILE_NAME);
    }
  } catch {
    // Arquivo ainda não existia
  }
}

function openLocalVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB indisponível'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 2);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
      if (!db.objectStoreNames.contains(IDB_HANDLES_STORE)) {
        db.createObjectStore(IDB_HANDLES_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveBackupHandleToIDB(
  handle: FileHandleLike | DirectoryHandleLike,
  kind: 'dir' | 'file'
): Promise<void> {
  try {
    const db = await openLocalVaultDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_HANDLES_STORE, 'readwrite');
      tx.objectStore(IDB_HANDLES_STORE).put({ handle, kind }, 'auto_backup_target');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Silencioso
  }
}

export async function loadBackupHandleFromIDB(): Promise<SavedHandleRecord | null> {
  try {
    const db = await openLocalVaultDB();
    return await new Promise<SavedHandleRecord | null>((resolve) => {
      const tx = db.transaction(IDB_HANDLES_STORE, 'readonly');
      const req = tx.objectStore(IDB_HANDLES_STORE).get('auto_backup_target');
      req.onsuccess = () => {
        db.close();
        resolve((req.result as SavedHandleRecord) || null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export async function clearBackupHandleFromIDB(): Promise<void> {
  try {
    const db = await openLocalVaultDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_HANDLES_STORE, 'readwrite');
      tx.objectStore(IDB_HANDLES_STORE).delete('auto_backup_target');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Silencioso
  }
}

let fileWriteQueue: Promise<boolean> = Promise.resolve(true);

export function writePayloadToLinkedTarget(
  payload: BackupPayload,
  handles: LinkedHandlesState
): Promise<boolean> {
  fileWriteQueue = fileWriteQueue.then(async () => {
    try {
      let targetFileHandle = handles.linkedFileHandle;
      if (!targetFileHandle && handles.linkedDirHandle) {
        targetFileHandle = await handles.linkedDirHandle.getFileHandle(AUTO_BACKUP_FILENAME, {
          create: true,
        });
      }
      if (!targetFileHandle) return false;
      const writable = await targetFileHandle.createWritable({ keepExistingData: false });
      await writable.write(JSON.stringify(payload, null, 2));
      await writable.close();
      return true;
    } catch (e) {
      console.warn('Erro ao gravar backup automático na pasta:', e);
      return false;
    }
  });
  return fileWriteQueue;
}

export async function readPayloadFromLinkedTarget(
  handles: LinkedHandlesState
): Promise<BackupPayload | null> {
  try {
    let targetFileHandle = handles.linkedFileHandle;
    if (!targetFileHandle && handles.linkedDirHandle) {
      targetFileHandle = await handles.linkedDirHandle.getFileHandle(AUTO_BACKUP_FILENAME, {
        create: false,
      });
    }
    if (!targetFileHandle) return null;
    const file = await targetFileHandle.getFile();
    const text = await file.text();
    return validarBackup(JSON.parse(text));
  } catch {
    return null;
  }
}

export async function saveToIndexedDB(payload: BackupPayload): Promise<void> {
  try {
    const db = await openLocalVaultDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(payload, 'latest_backup');
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // Silencioso
  }
}

export async function loadFromIndexedDB(): Promise<BackupPayload | null> {
  try {
    const db = await openLocalVaultDB();
    return await new Promise<BackupPayload | null>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get('latest_backup');
      req.onsuccess = () => {
        db.close();
        resolve(validarBackup(req.result));
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

export function clearIndexedDB(): Promise<void> {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      resolve();
      return;
    }
    const safetyTimeout = setTimeout(resolve, 600);
    try {
      const req = indexedDB.open(IDB_NAME, 2);
      req.onupgradeneeded = (e) => {
        const db = (e.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
        if (!db.objectStoreNames.contains(IDB_HANDLES_STORE)) {
          db.createObjectStore(IDB_HANDLES_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        try {
          const storeNames = db.objectStoreNames.contains(IDB_HANDLES_STORE)
            ? [IDB_STORE, IDB_HANDLES_STORE]
            : [IDB_STORE];
          const tx = db.transaction(storeNames, 'readwrite');
          tx.objectStore(IDB_STORE).clear();
          if (db.objectStoreNames.contains(IDB_HANDLES_STORE)) {
            tx.objectStore(IDB_HANDLES_STORE).clear();
          }
          tx.oncomplete = () => {
            clearTimeout(safetyTimeout);
            db.close();
            resolve();
          };
          tx.onerror = () => {
            clearTimeout(safetyTimeout);
            db.close();
            resolve();
          };
        } catch {
          clearTimeout(safetyTimeout);
          db.close();
          resolve();
        }
      };
      req.onerror = () => {
        clearTimeout(safetyTimeout);
        resolve();
      };
      req.onblocked = () => {
        clearTimeout(safetyTimeout);
        resolve();
      };
    } catch {
      clearTimeout(safetyTimeout);
      resolve();
    }
  });
}

export interface LoadResult {
  entries: Entry[];
  isDemo: boolean;
  handles: LinkedHandlesState;
  toastMessage: string | null;
}

export async function loadDataWithFallback(): Promise<LoadResult> {
  let loaded: BackupPayload | null = null;
  let toastMessage: string | null = null;
  const handles: LinkedHandlesState = {
    linkedFileHandle: null,
    linkedDirHandle: null,
  };

  try {
    const saved = SafeStorage.getItem(STORAGE_KEY);
    if (saved) loaded = validarBackup(JSON.parse(saved));
  } catch (e) {
    console.warn('Erro ao ler SafeStorage:', e);
  }

  if (!loaded || !Array.isArray(loaded.entries) || loaded.entries.length === 0) {
    const vaultBackup = await loadFromIndexedDB();
    if (vaultBackup && Array.isArray(vaultBackup.entries) && vaultBackup.entries.length > 0) {
      loaded = vaultBackup;
      SafeStorage.setItem(STORAGE_KEY, JSON.stringify(vaultBackup));
      toastMessage = 'Dados recuperados do cofre local! 🛡️';
    }
  }

  if (!loaded || !Array.isArray(loaded.entries) || loaded.entries.length === 0) {
    const opfsBackup = await loadFromSilentOPFS();
    if (opfsBackup && Array.isArray(opfsBackup.entries) && opfsBackup.entries.length > 0) {
      loaded = opfsBackup;
      SafeStorage.setItem(STORAGE_KEY, JSON.stringify(opfsBackup));
      await saveToIndexedDB(opfsBackup);
      toastMessage = 'Dados recuperados do arquivo interno! 🛡️';
    }
  }

  try {
    const savedTarget = await loadBackupHandleFromIDB();
    if (savedTarget && savedTarget.handle) {
      const perm = await savedTarget.handle.queryPermission({ mode: 'readwrite' });
      if (perm === 'granted') {
        if (savedTarget.kind === 'dir') {
          handles.linkedDirHandle = savedTarget.handle as DirectoryHandleLike;
        } else {
          handles.linkedFileHandle = savedTarget.handle as FileHandleLike;
        }

        const folderData = await readPayloadFromLinkedTarget(handles);
        if (folderData && Array.isArray(folderData.entries) && folderData.entries.length > 0) {
          const localTime = loaded && loaded.updatedAt ? Date.parse(loaded.updatedAt) : 0;
          const folderTime = folderData.updatedAt ? Date.parse(folderData.updatedAt) : 0;
          if (
            !loaded ||
            !Array.isArray(loaded.entries) ||
            loaded.entries.length === 0 ||
            folderTime > localTime
          ) {
            loaded = folderData;
            SafeStorage.setItem(STORAGE_KEY, JSON.stringify(folderData));
            await saveToIndexedDB(folderData);
            toastMessage = 'Backup carregado automaticamente da sua pasta! 📁';
          }
        }
      }
    }
  } catch {
    // Silencioso
  }

  return {
    entries: loaded && Array.isArray(loaded.entries) ? loaded.entries : [],
    isDemo: Boolean(loaded?.isDemo),
    handles,
    toastMessage,
  };
}

export interface SaveResult {
  footerStatus: string;
  fsSyncMessage: string | null;
}

export async function saveDataAllLayers(
  entries: Entry[],
  isDemo: boolean,
  handles: LinkedHandlesState
): Promise<SaveResult> {
  const payload: BackupPayload = {
    app: 'Meu Bolso Simples',
    updatedAt: new Date().toISOString(),
    entries,
    isDemo,
  };

  const savedLocal = SafeStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  const hasLinked = Boolean(handles.linkedDirHandle || handles.linkedFileHandle);
  const diskSyncPromise = hasLinked
    ? writePayloadToLinkedTarget(payload, handles)
    : Promise.resolve(false);

  await Promise.all([saveToIndexedDB(payload), saveToSilentOPFS(payload), diskSyncPromise]);
  const synced = await diskSyncPromise;

  if (hasLinked) {
    if (synced) {
      const hora = new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      return {
        footerStatus: `Pasta sincronizada automaticamente às ${hora} ✓`,
        fsSyncMessage: `Última sincronização em "${AUTO_BACKUP_FILENAME}": ${hora} ✓`,
      };
    }
    return {
      footerStatus: '⚠️ Permissão da pasta expirou — abra Backup e clique em Reconectar.',
      fsSyncMessage: null,
    };
  }

  if (savedLocal) {
    return {
      footerStatus: 'Salvo automaticamente no navegador e no cofre local ✓',
      fsSyncMessage: null,
    };
  }

  return {
    footerStatus: 'Salvo na sessão atual; baixe o arquivo .json para guardar no computador.',
    fsSyncMessage: null,
  };
}

export function buildBackupPayloadString(entries: Entry[], isDemo: boolean): string {
  return JSON.stringify(
    {
      app: 'Meu Bolso Simples',
      exportedAt: new Date().toISOString(),
      entries,
      isDemo,
    },
    null,
    2
  );
}
