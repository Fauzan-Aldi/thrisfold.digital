import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { WA_NUMBER, stageContent, type Lang } from './data/stageContent';
import { type Stage, type StageCallbacks } from './three/stage';
import { StageCanvas } from './components/StageCanvas';
import { StageChrome } from './components/StageChrome';
import { StagePanels } from './components/StagePanels';

export default function App() {
  const [lang, setLang] = useState<Lang>('id');
  const [page, setPage] = useState(0);
  const [service, setService] = useState(0);
  const [feature, setFeature] = useState(0);
  const [product, setProduct] = useState(0);
  const [step, setStep] = useState(0);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ name: '', need: '0', message: '' });

  const stageRef = useRef<Stage | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const copy = stageContent[lang];
  const ui = copy.ui;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3600);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const stageCallbacks = useMemo<StageCallbacks>(
    () => ({
      onPage: setPage,
      onService: setService,
      onFeature: setFeature,
      onProduct: setProduct,
      onStep: setStep,
      onHover: setHoverLabel,
      onReady: () => setReady(true),
    }),
    [],
  );

  const handleStage = useCallback((stage: Stage | null) => {
    stageRef.current = stage;
  }, []);

  const handleFallback = useCallback(() => {
    setFallback(true);
    setReady(true);
  }, []);

  const goPage = useCallback((index: number) => {
    stageRef.current?.go(index);
  }, []);

  const changeItem = useCallback(
    (delta: number) => {
      if (page === 4 && step === copy.steps.length - 1 && delta > 0) {
        goPage(5);
        return;
      }
      stageRef.current?.step(delta);
    },
    [page, step, copy.steps.length, goPage],
  );

  const selectItem = useCallback((index: number) => {
    stageRef.current?.select(index);
  }, []);

  const handleConsult = useCallback(
    (serviceIndex: number) => {
      setForm((f) => ({ ...f, need: String(serviceIndex) }));
      goPage(5);
    },
    [goPage],
  );

  const handleFormChange = useCallback((field: 'name' | 'need' | 'message', value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
  }, []);

  const openWhatsApp = useCallback(() => {
    const message =
      lang === 'id'
        ? 'Halo BREN Digital, saya ingin konsultasi gratis.'
        : 'Hello BREN Digital, I would like a free consultation.';
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    showToast(ui.toastOpening);
  }, [lang, ui.toastOpening, showToast]);

  const handleSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const needLabel = form.need === 'x' ? ui.fieldNeedOther : copy.services[Number(form.need)].t;
      const tail = form.message.trim();
      const message = (
        lang === 'id'
          ? `Halo BREN Digital, saya ${form.name}.\nKebutuhan: ${needLabel}.\n${tail}`
          : `Hello BREN Digital, I'm ${form.name}.\nNeed: ${needLabel}.\n${tail}`
      ).trim();

      if (WA_NUMBER) {
        window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
        showToast(ui.toastOpening);
        return;
      }
      navigator.clipboard
        ?.writeText(message)
        .then(() => showToast(ui.toastCopied))
        .catch(() => showToast(ui.toastCopied));
    },
    [form, lang, copy.services, ui.fieldNeedOther, ui.toastOpening, ui.toastCopied, showToast],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName ?? '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (e.key === 'ArrowRight') {
        if (page === 0) goPage(1);
        else if (page > 0 && page < 5) changeItem(1);
      } else if (e.key === 'ArrowLeft') {
        if (page > 0 && page < 5) changeItem(-1);
      } else if (/^[1-6]$/.test(e.key)) {
        goPage(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [page, goPage, changeItem]);

  return (
    <div className={`app${fallback ? ' nogl' : ''}`}>
      {!fallback && (
        <StageCanvas
          lang={lang}
          label={ui.canvasLabel}
          callbacks={stageCallbacks}
          onStage={handleStage}
          onFallback={handleFallback}
        />
      )}

      <StageChrome
        lang={lang}
        ui={ui}
        pages={copy.pages}
        page={page}
        hint={copy.pages[page].hint}
        hoverLabel={hoverLabel}
        ready={ready}
        toast={toast}
        onGoPage={goPage}
        onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
        onWhatsApp={openWhatsApp}
      />

      <StagePanels
        lang={lang}
        copy={copy}
        ui={ui}
        page={page}
        service={service}
        feature={feature}
        product={product}
        step={step}
        onGoPage={goPage}
        onSelect={selectItem}
        onStepDelta={changeItem}
        onConsult={handleConsult}
        form={form}
        onFormChange={handleFormChange}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
