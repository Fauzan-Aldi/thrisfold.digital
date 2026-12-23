import { useEffect, useRef, useState } from 'react';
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
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (index: number) => {
    onGoPage(index);
    setMenuOpen(false);
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [page]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('header')) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [menuOpen]);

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
        <a className="logo" href="#beranda" onClick={(e) => { e.preventDefault(); handleNav(0); }} aria-label={ui.preloader}>
          <img className="logo-mark" src="/logobren.png" alt="" width={30} height={30} />
          <span>
            {ui.brand}
            <b>{ui.brandSuffix}</b>
          </span>
        </a>

        <nav id="primary-nav" className={menuOpen ? 'nav open' : 'nav'} aria-label="Menu utama">
          {pages.map((p, i) => (
            <button
              key={p.nav}
              className={page === i ? 'on' : ''}
              aria-current={page === i ? 'page' : undefined}
              onClick={() => handleNav(i)}
            >
              {p.nav}
            </button>
          ))}
          <button className="nav-cta" onClick={() => handleNav(5)}>
            {ui.cta}
          </button>
        </nav>

        <div className="tools">
          <button className="lang" onClick={onToggleLang} aria-label={ui.langSwitch} title={ui.langSwitch}>
            {lang === 'id' ? 'ID' : 'EN'}
          </button>
          <button className="cta dtop" onClick={() => onGoPage(5)}>
            {ui.cta}
          </button>
          <button
            className={menuOpen ? 'burger open' : 'burger'}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={ui.menuLabel}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
          >
            <i />
            <i />
            <i />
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
