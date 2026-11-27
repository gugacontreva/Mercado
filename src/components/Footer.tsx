export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/90 py-5 pb-20 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 md:pb-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6">
        <div className="group flex items-center gap-2.5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900/5 ring-1 ring-slate-200/80 dark:bg-cyan-950/40 dark:ring-cyan-800/50"
            aria-hidden="true"
          >
            <svg
              viewBox="-11.5 -10.23174 23 20.46348"
              className="react-logo-spin h-5 w-5 text-cyan-500 drop-shadow-[0_0_6px_rgba(34,211,238,0.55)] dark:text-cyan-400"
            >
              <circle cx="0" cy="0" r="2.05" fill="currentColor" />
              <g stroke="currentColor" strokeWidth="1" fill="none">
                <ellipse rx="11" ry="4.2" />
                <ellipse rx="11" ry="4.2" transform="rotate(60)" />
                <ellipse rx="11" ry="4.2" transform="rotate(120)" />
              </g>
            </svg>
          </span>
          <span className="font-medium text-slate-700 dark:text-slate-200">
            Nosso Mercado Pepe
          </span>
          <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">•</span>
          <span className="hidden sm:inline">
            Desenvolvido com <strong className="font-semibold text-cyan-600 dark:text-cyan-400">React</strong> &amp; Google Apps Script
          </span>
        </div>

        <p className="text-[11px] text-slate-400 dark:text-slate-500 sm:text-xs">
          Passe o mouse no ícone para acelerar o efeito React
        </p>
      </div>
    </footer>
  );
}
