import React from 'react';

interface BackupModalProps {
  isOpen: boolean;
  vaultTitle: string;
  vaultText: string;
  fsButtonLabel: string;
  fsStatusText: string;
  showReconnectButton: boolean;
  onClose: () => void;
  onLinkLocalFile: () => void;
  onReconnectHandle: () => void;
  onExportBackup: () => void;
  onImportBackup: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLoadDemo: () => void;
  onConfirmClearAll: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  vaultTitle,
  vaultText,
  fsButtonLabel,
  fsStatusText,
  showReconnectButton,
  onClose,
  onLinkLocalFile,
  onReconnectHandle,
  onExportBackup,
  onImportBackup,
  onLoadDemo,
  onConfirmClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="backup-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Backup Local e Dados"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            💾 Backup Local e Dados
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Status do Cofre Local e Pasta Automática */}
        <div
          id="vault-status-card"
          className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <span id="vault-status-icon" className="text-base">
              🛡️
            </span>
            <span
              id="vault-status-title"
              className="text-xs font-extrabold text-emerald-950 dark:text-emerald-200"
            >
              {vaultTitle}
            </span>
          </div>
          <p
            id="vault-status-text"
            className="text-[11px] text-emerald-900/80 dark:text-emerald-300/80 leading-relaxed"
          >
            {vaultText}
          </p>

          {/* Vínculo de Pasta Automática */}
          <div
            id="fs-api-box"
            className="pt-2.5 border-t border-emerald-200/80 dark:border-emerald-800/50 space-y-2"
          >
            <button
              type="button"
              onClick={onLinkLocalFile}
              className="w-full py-2.5 px-3 rounded-xl text-xs font-extrabold bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white transition flex items-center justify-center gap-2 shadow-sm"
            >
              <span>📁</span>
              <span id="fs-api-btn-label">{fsButtonLabel}</span>
            </button>
            {showReconnectButton && (
              <button
                type="button"
                id="btn-reconnect-handle"
                onClick={onReconnectHandle}
                className="w-full py-2 px-3 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-white transition flex items-center justify-center gap-2 shadow-sm"
              >
                <span>🔄</span>
                <span>Reconectar Pasta Salva</span>
              </button>
            )}
            <p
              id="fs-api-status"
              className="text-[11px] text-slate-600 dark:text-slate-400 text-center leading-relaxed"
            >
              {fsStatusText}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onExportBackup}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 transition text-left"
          >
            <div>
              <span className="block text-sm font-bold">📥 Baixar Arquivo de Backup (.json)</span>
              <span className="block text-xs opacity-80">
                Salva uma cópia completa no seu computador ou celular
              </span>
            </div>
            <span className="text-lg">➔</span>
          </button>

          <label className="w-full flex items-center justify-between p-4 rounded-2xl bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 dark:hover:bg-sky-500/20 text-sky-900 dark:text-sky-200 transition text-left cursor-pointer">
            <div>
              <span className="block text-sm font-bold">📤 Restaurar Arquivo de Backup</span>
              <span className="block text-xs opacity-80">
                Abre a janela do computador para escolher um .json
              </span>
            </div>
            <span className="text-lg">➔</span>
            <input
              id="backup-file-input"
              type="file"
              accept=".json,application/json"
              onChange={onImportBackup}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              onLoadDemo();
              onClose();
            }}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition text-left"
          >
            <div>
              <span className="block text-sm font-bold">👀 Ver Exemplo Preenchido</span>
              <span className="block text-xs opacity-75">
                Preenche o mês com salário, cartão e investimentos
              </span>
            </div>
            <span className="text-lg">➔</span>
          </button>

          <button
            type="button"
            onClick={onConfirmClearAll}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/20 transition text-left"
          >
            <div>
              <span className="block text-sm font-extrabold">🗑️ Resetar Todos os Dados</span>
              <span className="block text-xs text-rose-100">
                Apaga todos os lançamentos, parcelas e configurações
              </span>
            </div>
            <span className="text-lg font-bold">➔</span>
          </button>
        </div>
      </div>
    </div>
  );
};
