import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdvanceModal } from './components/AdvanceModal';
import { AnnualModal } from './components/AnnualModal';
import { BackupModal } from './components/BackupModal';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { ConfirmModal } from './components/ConfirmModal';
import { EntriesSection } from './components/EntriesSection';
import { EntryModal, type EntryModalInitialConfig } from './components/EntryModal';
import { Header } from './components/Header';
import { HelpModal } from './components/HelpModal';
import { PdfModal } from './components/PdfModal';
import { SummaryCards } from './components/SummaryCards';
import { ThermometerSection } from './components/ThermometerSection';
import { ToastContainer } from './components/ToastContainer';
import type {
  BackupPayload,
  ConfirmDialogConfig,
  Entry,
  FilterType,
  InstallmentAmountMode,
  PaymentMethod,
  ToastMessage,
  EntryType,
  ExpenseCategoryId,
} from './types';
import {
  advanceInstallments,
  computeMonthMetrics,
  createDemoEntries,
  createFixedCopiesFromPreviousMonth,
  createNewEntries,
  formatBRL,
  generateId,
  getDefaultDateForSelectedMonth,
  getMonthEntries,
  getNextYearMonth,
  getPreviousMonthFixedEntries,
  getPreviousYearMonth,
  getYearEntries,
  MONTH_NAMES,
} from './utils/finance';
import {
  generateAnnualPDFReport,
  generateMonthlyPDFReport,
  type GeneratedPdfResult,
} from './utils/pdf';
import { requestPersistentStorage, setupPWAManifestAndIcons } from './utils/pwa';
import {
  AUTO_BACKUP_FILENAME,
  buildBackupPayloadString,
  clearIndexedDB,
  clearSilentOPFS,
  loadBackupHandleFromIDB,
  loadDataWithFallback,
  readPayloadFromLinkedTarget,
  SafeStorage,
  saveBackupHandleToIDB,
  saveDataAllLayers,
  STORAGE_KEY,
  THEME_KEY,
  validarBackup,
  type DirectoryHandleLike,
  type FileHandleLike,
  type LinkedHandlesState,
} from './utils/storage';

interface FilePickerWindow extends Window {
  showDirectoryPicker?: (options?: { mode?: 'read' | 'readwrite' }) => Promise<DirectoryHandleLike>;
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{ description: string; accept: Record<string, string[]> }>;
  }) => Promise<FileHandleLike>;
}

export default function App() {
  const initialDate = useMemo(() => new Date(), []);
  const [year, setYear] = useState<number>(initialDate.getFullYear());
  const [month, setMonth] = useState<number>(initialDate.getMonth() + 1);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState<string>('');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [hideValues, setHideValues] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modais
  const [entryModalConfig, setEntryModalConfig] = useState<EntryModalInitialConfig | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isBackupOpen, setIsBackupOpen] = useState<boolean>(false);
  const [isPdfOpen, setIsPdfOpen] = useState<boolean>(false);
  const [isAnnualOpen, setIsAnnualOpen] = useState<boolean>(false);
  const [advanceEntryId, setAdvanceEntryId] = useState<string | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [pdfReady, setPdfReady] = useState<GeneratedPdfResult | null>(null);

  // Persistência e File System Access API
  const handlesRef = useRef<LinkedHandlesState>({
    linkedFileHandle: null,
    linkedDirHandle: null,
  });
  const [backupDotColor, setBackupDotColor] = useState<string>('bg-emerald-500');
  const [vaultTitle, setVaultTitle] = useState<string>('Salvamento Automático Ativo');
  const [vaultText, setVaultText] = useState<string>(
    'Seus lançamentos são gravados automaticamente no navegador a cada alteração.'
  );
  const [fsButtonLabel, setFsButtonLabel] = useState<string>(
    'Escolher Pasta de Backup Automático'
  );
  const [fsStatusText, setFsStatusText] = useState<string>(
    'Escolha uma pasta no computador para salvar e ler seu backup automaticamente.'
  );
  const [showReconnectButton, setShowReconnectButton] = useState<boolean>(false);
  const [footerBackupInfo, setFooterBackupInfo] = useState<string>(
    'Salvo silenciosamente no navegador e no cofre local do aparelho.'
  );

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshLocalFileSupportUI = useCallback(async (customFooter?: string) => {
    const { linkedDirHandle, linkedFileHandle } = handlesRef.current;

    if (linkedDirHandle || linkedFileHandle) {
      const targetName = linkedDirHandle ? linkedDirHandle.name : linkedFileHandle!.name;
      setBackupDotColor('bg-indigo-500');
      setFsButtonLabel(`🟢 Pasta/Arquivo Ativo: ${targetName}`);
      setFsStatusText(
        `Atualizando automaticamente "${AUTO_BACKUP_FILENAME}" a cada alteração.`
      );
      setShowReconnectButton(false);
    } else {
      const savedTarget = await loadBackupHandleFromIDB();
      if (savedTarget && savedTarget.handle) {
        setShowReconnectButton(true);
        setFsStatusText(
          `Pasta/arquivo "${savedTarget.handle.name}" salvo! Clique em "Reconectar" para retomar o sync automático.`
        );
      } else {
        setShowReconnectButton(false);
      }
      if (SafeStorage.isPersistent) {
        setBackupDotColor('bg-emerald-500');
      }
    }

    if (!SafeStorage.isPersistent && !linkedDirHandle && !linkedFileHandle) {
      setBackupDotColor('bg-amber-500');
      setVaultTitle('Modo Sessão (Google Sites)');
      setVaultText(
        'O navegador restringiu o armazenamento local neste quadro. Baixe o arquivo .json antes de sair.'
      );
    } else {
      setVaultTitle('Salvamento Automático Ativo');
      setVaultText(
        'Seus lançamentos são gravados automaticamente no navegador a cada alteração.'
      );
    }

    if (customFooter) {
      setFooterBackupInfo(customFooter);
    } else if (linkedDirHandle || linkedFileHandle) {
      setFooterBackupInfo('Protegido: atualizando automaticamente o backup na pasta vinculada.');
    } else if (!SafeStorage.isPersistent) {
      setFooterBackupInfo(
        'Modo Google Sites: salve um backup .json antes de fechar para não perder dados.'
      );
    } else {
      setFooterBackupInfo('Salvo automaticamente no navegador e no cofre local do aparelho.');
    }
  }, []);

  const persistState = useCallback(
    async (nextEntries: Entry[], nextIsDemo: boolean) => {
      const result = await saveDataAllLayers(nextEntries, nextIsDemo, handlesRef.current);
      setFooterBackupInfo(result.footerStatus);
      if (result.fsSyncMessage) {
        setFsStatusText(result.fsSyncMessage);
      }
    },
    []
  );

  // Inicialização única
  useEffect(() => {
    const savedTheme = SafeStorage.getItem(THEME_KEY);
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }

    setupPWAManifestAndIcons();
    requestPersistentStorage();

    (async () => {
      try {
        const loaded = await loadDataWithFallback();
        handlesRef.current = loaded.handles;
        setEntries(loaded.entries);
        setIsDemo(loaded.isDemo);
        if (loaded.toastMessage) {
          showToast(loaded.toastMessage);
        }
      } catch {
        // Silencioso
      }
      await refreshLocalFileSupportUI();
    })();
  }, [refreshLocalFileSupportUI, showToast]);

  // Fechar modais com Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEntryModalConfig(null);
        setIsHelpOpen(false);
        setIsBackupOpen(false);
        setConfirmConfig(null);
        setIsPdfOpen(false);
        setIsAnnualOpen(false);
        setAdvanceEntryId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Dados derivados do mês/ano
  const monthItems = useMemo(() => getMonthEntries(entries, year, month), [entries, year, month]);
  const yearItems = useMemo(() => getYearEntries(entries, year), [entries, year]);
  const metrics = useMemo(() => computeMonthMetrics(entries, year, month), [entries, year, month]);

  const prevMonthFixed = useMemo(() => {
    if (monthItems.length > 0) return [];
    return getPreviousMonthFixedEntries(entries, year, month);
  }, [entries, monthItems.length, year, month]);

  const prevYearMonth = useMemo(() => getPreviousYearMonth(year, month), [year, month]);

  const advanceEntry = useMemo(
    () => (advanceEntryId ? entries.find((e) => e.id === advanceEntryId) || null : null),
    [advanceEntryId, entries]
  );

  // Handlers de cabeçalho e navegação
  const handleToggleTheme = () => {
    const nextDark = !isDark;
    document.documentElement.classList.toggle('dark', nextDark);
    SafeStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light');
    setIsDark(nextDark);
  };

  const handleTogglePrivacy = () => {
    setHideValues((prev) => {
      const next = !prev;
      showToast(next ? 'Valores ocultados na tela 🙈' : 'Valores visíveis novamente 👁️');
      return next;
    });
  };

  const handleChangeMonth = (delta: number) => {
    const target =
      delta > 0 ? getNextYearMonth(year, month) : getPreviousYearMonth(year, month);
    setYear(target.year);
    setMonth(target.month);
  };

  const handleJumpToCurrentMonth = () => {
    const today = new Date();
    setYear(today.getFullYear());
    setMonth(today.getMonth() + 1);
  };

  // Handlers de lançamentos
  const handleSaveNew = (params: {
    type: EntryType;
    typedAmount: number;
    description: string;
    category: ExpenseCategoryId;
    paymentMethod: PaymentMethod;
    date: string;
    paid: boolean;
    fixed: boolean;
    installmentCount: number;
    installmentAmountMode: InstallmentAmountMode;
  }) => {
    const created = createNewEntries(params);
    const nextEntries = [...entries, ...created];
    setEntries(nextEntries);

    if (params.date) {
      const parts = params.date.split('-');
      setYear(parseInt(parts[0], 10));
      setMonth(parseInt(parts[1], 10));
    }

    const isCredit = params.type === 'expense' && params.paymentMethod === 'credit';
    if (isCredit && params.installmentCount > 1) {
      showToast(`Compra parcelada em ${params.installmentCount}x lançada nos próximos meses! 💳`);
    } else if (params.type === 'income') {
      showToast('Dinheiro recebido anotado! 💵');
    } else if (isCredit) {
      showToast('Compra no cartão de crédito anotada! 💳');
    } else {
      showToast('Gasto anotado com sucesso! ✓');
    }

    persistState(nextEntries, isDemo);
    setEntryModalConfig(null);
  };

  const handleSaveEdit = (updated: Entry) => {
    const nextEntries = entries.map((e) => (e.id === updated.id ? updated : e));
    setEntries(nextEntries);
    if (updated.date) {
      const parts = updated.date.split('-');
      setYear(parseInt(parts[0], 10));
      setMonth(parseInt(parts[1], 10));
    }
    showToast('Anotação atualizada! ✓');
    persistState(nextEntries, isDemo);
    setEntryModalConfig(null);
  };

  const handleTogglePaid = (id: string) => {
    const target = entries.find((e) => e.id === id);
    if (!target) return;
    const nextPaid = !target.paid;
    const nextEntries = entries.map((e) => (e.id === id ? { ...e, paid: nextPaid } : e));
    setEntries(nextEntries);
    persistState(nextEntries, isDemo);
    showToast(nextPaid ? 'Marcado como pago! ✓' : 'Marcado como falta pagar ⏳');
  };

  const handleDuplicate = (id: string) => {
    const item = entries.find((e) => e.id === id);
    if (!item) return;
    const copy: Entry = {
      ...item,
      id: generateId('id'),
      date: getDefaultDateForSelectedMonth(year, month),
    };
    const nextEntries = [...entries, copy];
    setEntries(nextEntries);
    persistState(nextEntries, isDemo);
    showToast(`"${item.description}" repetido com sucesso! 🔁`);
  };

  const handleConfirmDelete = (id: string) => {
    const item = entries.find((e) => e.id === id);
    if (!item) return;

    if (item.installmentGroupId && (item.installmentTotal || 1) > 1) {
      const groupItems = entries.filter((e) => e.installmentGroupId === item.installmentGroupId);
      if (groupItems.length > 1) {
        setConfirmConfig({
          emoji: '🗑️',
          title: 'Apagar compra parcelada?',
          message: `"${item.description}" possui ${groupItems.length} parcela(s). Deseja apagar apenas esta parcela ou todas as parcelas desta compra?`,
          confirmLabel: `Apagar Todas (${groupItems.length}x)`,
          onConfirm: () => {
            const nextEntries = entries.filter(
              (e) => e.installmentGroupId !== item.installmentGroupId
            );
            setEntries(nextEntries);
            persistState(nextEntries, isDemo);
            showToast('Todas as parcelas da compra foram apagadas.');
          },
          secondaryLabel: 'Só Esta Parcela',
          onSecondary: () => {
            const nextEntries = entries.filter((e) => e.id !== id);
            setEntries(nextEntries);
            persistState(nextEntries, isDemo);
            showToast('Parcela apagada.');
          },
        });
        return;
      }
    }

    setConfirmConfig({
      emoji: '🗑️',
      title: 'Apagar essa anotação?',
      message: `Deseja mesmo apagar "${item.description}" (${formatBRL(item.amount, false, true)})?`,
      confirmLabel: 'Sim, Apagar',
      onConfirm: () => {
        const nextEntries = entries.filter((e) => e.id !== id);
        setEntries(nextEntries);
        persistState(nextEntries, isDemo);
        showToast('Anotação apagada.');
      },
    });
  };

  const handleConfirmAdvance = (groupId: string, countToAdvance: number) => {
    const { updatedEntries, movedCount } = advanceInstallments(
      entries,
      groupId,
      year,
      month,
      countToAdvance
    );
    setEntries(updatedEntries);
    setAdvanceEntryId(null);
    persistState(updatedEntries, isDemo);
    showToast(`${movedCount} parcela(s) adiantada(s) para ${MONTH_NAMES[month - 1]}! ⏩`);
  };

  const handleConfirmPayCreditBill = () => {
    const unpaidCredit = monthItems.filter(
      (i) => i.type === 'expense' && i.paymentMethod === 'credit' && !i.paid
    );
    if (unpaidCredit.length === 0) return;

    const totalBill = unpaidCredit.reduce((acc, i) => acc + i.amount, 0);
    const monthName = MONTH_NAMES[month - 1];
    const unpaidIds = new Set(unpaidCredit.map((i) => i.id));

    setConfirmConfig({
      emoji: '💳',
      title: `Pagar fatura de ${monthName}?`,
      message: `Isso vai marcar ${unpaidCredit.length} compra(s) no cartão (${formatBRL(totalBill, false, true)}) como PAGAS neste mês.`,
      confirmLabel: 'Sim, Pagar Fatura',
      onConfirm: () => {
        const nextEntries = entries.map((i) => (unpaidIds.has(i.id) ? { ...i, paid: true } : i));
        setEntries(nextEntries);
        persistState(nextEntries, isDemo);
        showToast(`Fatura de ${monthName} marcada como paga! ✓`);
      },
    });
  };

  const handleCopyFixedFromPreviousMonth = () => {
    const copies = createFixedCopiesFromPreviousMonth(entries, year, month);
    if (copies.length === 0) return;
    const nextEntries = [...entries, ...copies];
    setEntries(nextEntries);
    persistState(nextEntries, isDemo);
    showToast(`${copies.length} contas fixas copiadas com sucesso! ✓`);
  };

  const handleLoadDemo = () => {
    const demo = createDemoEntries(year, month);
    setEntries(demo);
    setIsDemo(true);
    persistState(demo, true);
    showToast('Exemplo carregado com salário, cartão parcelado e investimentos! 👀');
  };

  // Backup, File System Access API & Reset Completo
  const handleConfirmClearAll = () => {
    setIsBackupOpen(false);
    setConfirmConfig({
      emoji: '🗑️',
      title: 'Resetar Todos os Dados?',
      message:
        'Tem certeza que deseja apagar TODOS os dados? Isso excluirá todos os lançamentos, parcelas e configurações permanentemente.',
      confirmLabel: 'Sim, Apagar Tudo',
      onConfirm: async () => {
        try {
          handlesRef.current = { linkedFileHandle: null, linkedDirHandle: null };
          SafeStorage.removeItem(STORAGE_KEY);
          SafeStorage.clearAppKeys(THEME_KEY);
          await clearIndexedDB();
          await clearSilentOPFS();
        } catch (err) {
          console.error('Erro ao resetar dados:', err);
        }
        setEntries([]);
        setIsDemo(false);
        setFilter('all');
        setHideValues(false);
        setSearch('');
        setFsButtonLabel('Escolher Pasta de Backup Automático');
        setFsStatusText(
          'Escolha uma pasta no computador para salvar e ler seu backup automaticamente.'
        );
        setShowReconnectButton(false);
        await refreshLocalFileSupportUI();
        showToast('Todos os dados foram resetados com sucesso!', 'success');
      },
    });
  };

  const handleExportBackup = () => {
    try {
      const dataStr = buildBackupPayloadString(entries, isDemo);
      const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const dateTag = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meu-bolso-backup-${dateTag}.json`;
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Silencioso
        }
      }, 2000);
      showToast('Arquivo de backup baixado no seu aparelho! 💾');
    } catch {
      showToast('Não foi possível baixar o arquivo de backup.', 'error');
    }
  };

  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        // Backup passa pela validação: arquivo inválido não apaga os dados atuais.
        const parsed = validarBackup(JSON.parse(String(e.target?.result || '')));
        if (parsed && parsed.entries.length > 0) {
          setEntries(parsed.entries);
          setIsDemo(false);
          persistState(parsed.entries, false);
          setIsBackupOpen(false);
          showToast('Anotações recuperadas com sucesso! ✓');
        } else {
          showToast('Arquivo inválido.', 'error');
        }
      } catch {
        showToast('Não foi possível ler esse arquivo.', 'error');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleLinkLocalFile = async () => {
    const pickerWindow = window as FilePickerWindow;

    if (typeof pickerWindow.showDirectoryPicker === 'function') {
      try {
        const dirHandle = await pickerWindow.showDirectoryPicker({ mode: 'readwrite' });
        let perm = await dirHandle.queryPermission({ mode: 'readwrite' });
        if (perm !== 'granted') {
          perm = await dirHandle.requestPermission({ mode: 'readwrite' });
        }
        if (perm !== 'granted') {
          showToast('Permissão de gravação na pasta foi negada.', 'error');
          return;
        }
        handlesRef.current = { linkedDirHandle: dirHandle, linkedFileHandle: null };
        await saveBackupHandleToIDB(dirHandle, 'dir');

        const existing = await readPayloadFromLinkedTarget(handlesRef.current);
        let nextEntries = entries;
        let nextIsDemo = isDemo;
        if (
          existing &&
          Array.isArray(existing.entries) &&
          existing.entries.length > 0 &&
          entries.length === 0
        ) {
          nextEntries = existing.entries;
          nextIsDemo = Boolean(existing.isDemo);
          setEntries(nextEntries);
          setIsDemo(nextIsDemo);
          showToast('Backup encontrado na pasta e restaurado automaticamente! 📁');
        } else {
          showToast('Pasta de backup automático vinculada com sucesso! 📁');
        }

        await persistState(nextEntries, nextIsDemo);
        await refreshLocalFileSupportUI();
        return;
      } catch (err) {
        const errorObj = err as { name?: string };
        if (errorObj?.name === 'AbortError') {
          showToast('Seleção de pasta cancelada.', 'error');
          return;
        }
        if (errorObj?.name === 'SecurityError') {
          setFsButtonLabel('⚠️ Bloqueado pelo quadro do Google Sites');
          setFsStatusText(
            'O navegador bloqueia acesso automático a pastas dentro de quadros incorporados (Google Sites). Use "Baixar" e "Restaurar Arquivo de Backup" abaixo.'
          );
          showToast(
            'O Google Sites bloqueia pasta automática no iframe. Use Baixar/Restaurar arquivo.',
            'error'
          );
          return;
        }
      }
    }

    if (typeof pickerWindow.showSaveFilePicker === 'function') {
      try {
        const fileHandle = await pickerWindow.showSaveFilePicker({
          suggestedName: AUTO_BACKUP_FILENAME,
          types: [
            {
              description: 'Arquivo de Backup Meu Bolso (.json)',
              accept: { 'application/json': ['.json'] },
            },
          ],
        });
        handlesRef.current = { linkedFileHandle: fileHandle, linkedDirHandle: null };
        await saveBackupHandleToIDB(fileHandle, 'file');
        await persistState(entries, isDemo);
        await refreshLocalFileSupportUI();
        showToast('Arquivo de backup automático vinculado com sucesso! 📁');
        return;
      } catch (err) {
        const errorObj = err as { name?: string };
        if (errorObj?.name === 'AbortError') {
          showToast('Seleção de arquivo cancelada.', 'error');
          return;
        }
        if (errorObj?.name === 'SecurityError') {
          setFsStatusText(
            'O Google Sites bloqueia vínculo automático com o computador dentro do quadro incorporado. Use "Baixar Arquivo de Backup" abaixo.'
          );
          showToast(
            'O Google Sites bloqueia vínculo fixo no iframe. Use Baixar Arquivo de Backup.',
            'error'
          );
          return;
        }
      }
    }

    handleExportBackup();
    setFsStatusText(
      'Este navegador não suporta pasta fixa; baixamos o backup .json para você.'
    );
  };

  const handleReconnectHandle = async () => {
    try {
      const savedTarget = await loadBackupHandleFromIDB();
      if (!savedTarget || !savedTarget.handle) return;
      const perm = await savedTarget.handle.requestPermission({ mode: 'readwrite' });
      if (perm !== 'granted') {
        showToast('Permissão negada para acessar a pasta salva.', 'error');
        return;
      }
      if (savedTarget.kind === 'dir') {
        handlesRef.current = {
          linkedDirHandle: savedTarget.handle as DirectoryHandleLike,
          linkedFileHandle: null,
        };
      } else {
        handlesRef.current = {
          linkedFileHandle: savedTarget.handle as FileHandleLike,
          linkedDirHandle: null,
        };
      }

      const folderData = await readPayloadFromLinkedTarget(handlesRef.current);
      let nextEntries = entries;
      let nextIsDemo = isDemo;
      if (
        folderData &&
        Array.isArray(folderData.entries) &&
        folderData.entries.length > 0 &&
        entries.length === 0
      ) {
        nextEntries = folderData.entries;
        nextIsDemo = Boolean(folderData.isDemo);
        setEntries(nextEntries);
        setIsDemo(nextIsDemo);
      }
      await persistState(nextEntries, nextIsDemo);
      await refreshLocalFileSupportUI();
      showToast('Pasta de backup reconectada com sucesso! 📁');
    } catch {
      showToast('Não foi possível reconectar neste quadro. Use Baixar/Restaurar arquivo.', 'error');
    }
  };

  // Relatórios PDF
  const handleGenerateMonthlyPdf = () => {
    try {
      const result = generateMonthlyPDFReport(entries, year, month, pdfReady?.url || null);
      setPdfReady(result);
      showToast(
        `${result.titleLabel} gerado! Use "Abrir PDF em Nova Aba" se não baixar direto. 📄`
      );
    } catch {
      showToast('Não foi possível gerar o PDF neste navegador.', 'error');
    }
  };

  const handleGenerateAnnualPdf = () => {
    try {
      const result = generateAnnualPDFReport(entries, year, pdfReady?.url || null);
      setPdfReady(result);
      setIsAnnualOpen(false);
      setIsPdfOpen(true);
      showToast(
        `${result.titleLabel} gerado! Use "Abrir PDF em Nova Aba" se não baixar direto. 📄`
      );
    } catch {
      showToast('Não foi possível gerar o PDF neste navegador.', 'error');
    }
  };

  return (
    <>
      <div id="app-shell">
        <Header
          year={year}
          month={month}
          hideValues={hideValues}
          isDark={isDark}
          backupDotColor={backupDotColor}
          onTogglePrivacy={handleTogglePrivacy}
          onToggleTheme={handleToggleTheme}
          onOpenAnnual={() => setIsAnnualOpen(true)}
          onOpenPdf={() => setIsPdfOpen(true)}
          onOpenBackup={() => setIsBackupOpen(true)}
          onOpenHelp={() => setIsHelpOpen(true)}
          onChangeMonth={handleChangeMonth}
          onJumpToCurrentMonth={handleJumpToCurrentMonth}
        />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-5">
          {/* Banner de Modo Exemplo */}
          {isDemo && entries.length > 0 && (
            <div
              id="demo-banner"
              className="p-4 rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/80 dark:border-amber-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">👀</span>
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-200">
                    Você está vendo um exemplo preenchido
                  </p>
                  <p className="text-xs text-amber-800/80 dark:text-amber-300/80">
                    Quando quiser começar a anotar as suas próprias contas, clique abaixo para zerar.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleConfirmClearAll}
                className="w-full sm:w-auto px-4 py-2.5 rounded-2xl text-xs font-extrabold bg-amber-600 hover:bg-amber-500 text-white shadow-sm transition shrink-0"
              >
                🧹 Zerar e Começar o Meu
              </button>
            </div>
          )}

          <SummaryCards
            metrics={metrics}
            hideValues={hideValues}
            onOpenCreditQuickModal={() =>
              setEntryModalConfig({
                mode: 'create',
                type: 'expense',
                category: 'outros',
                paymentMethod: 'credit',
              })
            }
            onConfirmPayCreditBill={handleConfirmPayCreditBill}
            onOpenInvestmentQuickModal={() =>
              setEntryModalConfig({
                mode: 'create',
                type: 'expense',
                category: 'investimentos',
                paymentMethod: 'cash',
                presetDescription: 'Guardar na Poupança / Caixinha',
              })
            }
            onOpenIncomeModal={() =>
              setEntryModalConfig({
                mode: 'create',
                type: 'income',
                category: 'casa',
                paymentMethod: 'cash',
              })
            }
            onOpenExpenseModal={() =>
              setEntryModalConfig({
                mode: 'create',
                type: 'expense',
                category: 'casa',
                paymentMethod: 'cash',
              })
            }
          />

          <ThermometerSection
            year={year}
            month={month}
            metrics={metrics}
            hideValues={hideValues}
            onViewPending={() => setFilter('pending')}
          />

          {/* Banner para Copiar Contas Fixas do Mês Anterior */}
          {prevMonthFixed.length > 0 && (
            <div
              id="copy-fixed-banner"
              className="p-4 rounded-3xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">📋</span>
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-sky-950 dark:text-sky-100">
                    Copiar contas e salário fixo do mês passado?
                  </p>
                  <p id="copy-fixed-desc" className="text-xs text-sky-800 dark:text-sky-300 mt-0.5">
                    Você tem {prevMonthFixed.length} item(ns) fixo(s) em{' '}
                    {MONTH_NAMES[prevYearMonth.month - 1]}. Clique para trazer para{' '}
                    {MONTH_NAMES[month - 1]}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyFixedFromPreviousMonth}
                className="w-full sm:w-auto px-4 py-2.5 rounded-2xl text-xs font-extrabold bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition shrink-0"
              >
                ✨ Copiar Contas Fixas
              </button>
            </div>
          )}

          {/* Área Inferior: Lista (Esquerda) e Gráfico (Direita) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <EntriesSection
              month={month}
              monthItems={monthItems}
              allEntries={entries}
              totalEntriesCount={entries.length}
              filter={filter}
              search={search}
              hideValues={hideValues}
              onSetFilter={setFilter}
              onSetSearch={setSearch}
              onTogglePaid={handleTogglePaid}
              onOpenAdvance={(id) => setAdvanceEntryId(id)}
              onDuplicate={handleDuplicate}
              onOpenEdit={(id) => {
                const target = entries.find((e) => e.id === id);
                if (!target) return;
                setEntryModalConfig({
                  mode: 'edit',
                  type: target.type,
                  category:
                    target.category && target.category !== 'salario'
                      ? (target.category as ExpenseCategoryId)
                      : 'casa',
                  paymentMethod: target.paymentMethod || 'cash',
                  editEntry: target,
                });
              }}
              onConfirmDelete={handleConfirmDelete}
              onLoadDemo={handleLoadDemo}
            />

            <CategoryBreakdown
              monthItems={monthItems}
              totalExpense={metrics.totalOutflow}
              hideValues={hideValues}
            />
          </div>
        </main>

        {/* Rodapé */}
        <footer className="max-w-5xl mx-auto px-4 sm:px-6 py-8 text-center space-y-1.5">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
            <span>🛡️</span>
            <span id="footer-backup-info">{footerBackupInfo}</span>
          </p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Meu Bolso — Simples, visual e 100% privado no seu dispositivo.
          </p>
        </footer>

        {/* 7 Modais */}
        <EntryModal
          isOpen={Boolean(entryModalConfig)}
          config={entryModalConfig}
          selectedYear={year}
          selectedMonth={month}
          onClose={() => setEntryModalConfig(null)}
          onSaveNew={handleSaveNew}
          onSaveEdit={handleSaveEdit}
          onShowToast={showToast}
        />

        <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

        <BackupModal
          isOpen={isBackupOpen}
          vaultTitle={vaultTitle}
          vaultText={vaultText}
          fsButtonLabel={fsButtonLabel}
          fsStatusText={fsStatusText}
          showReconnectButton={showReconnectButton}
          onClose={() => setIsBackupOpen(false)}
          onLinkLocalFile={handleLinkLocalFile}
          onReconnectHandle={handleReconnectHandle}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onLoadDemo={handleLoadDemo}
          onConfirmClearAll={handleConfirmClearAll}
        />

        <ConfirmModal config={confirmConfig} onClose={() => setConfirmConfig(null)} />

        <PdfModal
          isOpen={isPdfOpen}
          year={year}
          month={month}
          monthItemsCount={monthItems.length}
          yearItemsCount={yearItems.length}
          pdfReady={pdfReady}
          onClose={() => setIsPdfOpen(false)}
          onGenerateMonthly={handleGenerateMonthlyPdf}
          onGenerateAnnual={handleGenerateAnnualPdf}
        />

        <AnnualModal
          isOpen={isAnnualOpen}
          year={year}
          entries={entries}
          hideValues={hideValues}
          onClose={() => setIsAnnualOpen(false)}
          onSelectMonth={(m) => setMonth(m)}
          onGenerateAnnualPdf={handleGenerateAnnualPdf}
        />

        <AdvanceModal
          entry={advanceEntry}
          allEntries={entries}
          year={year}
          month={month}
          onClose={() => setAdvanceEntryId(null)}
          onConfirmAdvance={handleConfirmAdvance}
        />
      </div>

      <ToastContainer toasts={toasts} />
    </>
  );
}
