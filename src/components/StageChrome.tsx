import { useEffect, useRef } from 'react';
import type { Lang, PageCopy, UiCopy } from '../data/stageContent';

interface StageChromeProps {
  lang: Lang;
  ui: UiCopy;
  pages: PageCopy[];
  page: number;
  hint: string;
  hoverLabel: string | null;
  ready: boolean;
  toast: string;
  onGoPage: (index: number) => void;
  onToggleLang: () => void;
}

/** Header, hint, tooltip, kursor kustom, toast, dan preloader. */
export function StageChrome({
  lang,
  ui,
  pages,
  page,
  hint,
  hoverLabel,
  ready,
  toast,
  onGoPage,
  onToggleLang,
}: StageChromeProps) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (cursorRef.current) cursorRef.current.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      if (tipRef.current) tipRef.current.style.transform = `translate(${e.clientX + 16}px,${e.clientY + 18}px)`;
    };
    const down = () => cursorRef.current?.classList.add('dn');
    const up = () => cursorRef.current?.classList.remove('dn');
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <>
      <div className={ready ? 'pre off' : 'pre'}>
        <div>
          <i />
          {ui.preloader}
        </div>
      </div>

      <header>
        <a className="logo" href="#beranda" onClick={(e) => { e.preventDefault(); onGoPage(0); }} aria-label={ui.preloader}>
          <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="14" fill="none" stroke="#ff7a3d" strokeWidth="2" />
            <path d="M16 4l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffc15e" />
          </svg>
          <span>
            {ui.brand}
            <b>{ui.brandSuffix}</b>
          </span>
        </a>

        <nav className="nav" aria-label="Menu utama">
          {pages.map((p, i) => (
            <button
              key={p.nav}
              className={page === i ? 'on' : ''}
              aria-current={page === i ? 'page' : undefined}
              onClick={() => onGoPage(i)}
            >
              {p.nav}
            </button>
          ))}
        </nav>

        <div className="tools">
          <button className="lang" onClick={onToggleLang} aria-label={ui.langSwitch} title={ui.langSwitch}>
            {lang === 'id' ? 'ID' : 'EN'}
          </button>
          <button className="cta" onClick={() => onGoPage(5)}>
            {ui.cta}
          </button>
        </div>
      </header>

      <div className="hint">{hint}</div>

      <div className={`tip${hoverLabel ? ' on' : ''}`} ref={tipRef}>
        {hoverLabel}
      </div>
      <div className={`cur${hoverLabel ? ' hv' : ''}`} ref={cursorRef} />

      <div className={`toast${toast ? ' on' : ''}`} role="status">
        {toast}
      </div>
    </>
  );
}
