import { useEffect, useRef } from 'react';
import { createStage, type Stage, type StageCallbacks } from '../three/stage';
import type { Lang } from '../data/stageContent';

interface StageCanvasProps {
  lang: Lang;
  label: string;
  callbacks: StageCallbacks;
  /** dipanggil setiap instance panggung 3D dibuat / dibuang */
  onStage: (stage: Stage | null) => void;
  /** dipanggil bila WebGL tidak tersedia */
  onFallback: () => void;
}

/** Host canvas WebGL: membuat & membuang panggung 3D saat bahasa berubah. */
export function StageCanvas({ lang, label, callbacks, onStage, onFallback }: StageCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'gl';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', label);
    host.appendChild(canvas);

    let stage: Stage | null = null;
    try {
      stage = createStage(canvas, lang, callbacks);
      onStage(stage);
    } catch (err) {
      console.warn('WebGL tidak tersedia', err);
      onFallback();
    }

    return () => {
      stage?.dispose();
      canvas.remove();
      onStage(null);
    };
  }, [lang, label, callbacks, onStage, onFallback]);

  return <div className="gl-host" ref={hostRef} />;
}
