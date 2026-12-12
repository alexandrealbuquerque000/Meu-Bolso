import React from 'react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      id="help-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Como usar o Meu Bolso"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            ❓ Como usar o Meu Bolso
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

        <div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50">
            <p className="font-extrabold text-emerald-900 dark:text-emerald-200">
              1. Anote seu Salário
            </p>
            <p className="mt-0.5 text-xs">
              Clique no botão verde <strong>&quot;Recebi Dinheiro&quot;</strong> e digite o valor do
              seu salário ou dinheiro extra.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200/70 dark:border-purple-800/50">
            <p className="font-extrabold text-purple-900 dark:text-purple-200">
              2. Compras no Cartão e Parcelas
            </p>
            <p className="mt-0.5 text-xs">
              Use <strong>&quot;+ Compra no Crédito&quot;</strong> para lançar compras à vista ou
              parceladas (ex: 6x). O app cria as parcelas dos próximos meses sozinho e permite
              clicar em <strong>&quot;⏩ Adiantar&quot;</strong> quando quiser antecipar parcelas!
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200/70 dark:border-cyan-800/50">
            <p className="font-extrabold text-cyan-900 dark:text-cyan-200">
              3. Guarde seus Investimentos
            </p>
            <p className="mt-0.5 text-xs">
              Use o botão <strong>&quot;+ Guardar / Investir&quot;</strong> para acompanhar quanto
              você está juntando no mês e no ano.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/50">
            <p className="font-extrabold text-indigo-900 dark:text-indigo-200">
              4. PDF e Backup Silencioso
            </p>
            <p className="mt-0.5 text-xs">
              Tudo fica salvo silenciosamente no seu aparelho sem abrir janelas repetidas. Você pode
              baixar relatórios em <strong>&quot;PDF&quot;</strong> ou uma cópia de segurança em{' '}
              <strong>&quot;Backup&quot;</strong>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl text-xs font-extrabold bg-slate-900 dark:bg-emerald-600 text-white transition"
        >
          Entendi, vamos lá!
        </button>
      </div>
    </div>
  );
};
