import type { CSSProperties, FormEvent } from 'react';
import type { Lang, StageCopy, UiCopy } from '../data/stageContent';

interface StagePanelsProps {
  lang: Lang;
  copy: StageCopy;
  ui: UiCopy;
  page: number;
  service: number;
  feature: number;
  product: number;
  step: number;
  onGoPage: (index: number) => void;
  onSelect: (index: number) => void;
  onStepDelta: (delta: number) => void;
  onConsult: (serviceIndex: number) => void;
  form: { name: string; need: string; message: string };
  onFormChange: (field: 'name' | 'need' | 'message', value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
const pad = (n: number) => String(n).padStart(2, '0');

/** Enam panel kaca di atas panggung 3D. */
export function StagePanels({
  lang,
  copy,
  ui,
  page,
  service,
  feature,
  product,
  step,
  onGoPage,
  onSelect,
  onStepDelta,
  onConsult,
  form,
  onFormChange,
  onSubmit,
}: StagePanelsProps) {
  const svc = copy.services[service];
  const feat = copy.features[feature];
  const prod = copy.products[product];
  const stp = copy.steps[step];
  const lastStep = step === copy.steps.length - 1;
  const pgClass = (i: number) => `pg${page === i ? ' on' : ''}`;
  const accent = (c: string) => ({ '--ac': c }) as CSSProperties;

  return (
    <main>
      {/* 0 · Beranda */}
      <section className={pgClass(0)} data-side="L" style={accent(hex(copy.services[0].c))}>
        <div className="pnl plain">
          <span className="eyebrow">{ui.heroEyebrow}</span>
          <h1>
            {ui.heroLead}
            <em>{ui.heroAccent}</em>
          </h1>
          <p className="lead">{ui.heroDesc}</p>
          <div className="row">
            <button className="btn pri" onClick={() => onGoPage(1)}>
              {ui.heroPrimary}
            </button>
            <button className="btn ghost" onClick={() => onGoPage(2)}>
              {ui.heroSecondary}
            </button>
          </div>
          <div className="tags">
            {ui.heroTags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* 1 · Layanan */}
      <section className={pgClass(1)} data-side="R" style={accent(hex(svc.c))}>
        <div className="pnl">
          <div className="sw" key={`svc-${service}`}>
            <span className="eyebrow">
              {pad(service + 1)} · {ui.serviceEyebrow}
            </span>
            <h2>{svc.t}</h2>
            <p className="lead">{svc.d}</p>
            <ul className="ck">
              {svc.b.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <div className="fit">
              <b>{ui.bestFor}:</b> {svc.f}
            </div>
            <div className="row">
              <button className="btn pri" onClick={() => onConsult(service)}>
                {ui.serviceCta}
              </button>
              <button className="btn ghost sq" onClick={() => onStepDelta(-1)} aria-label={ui.prev}>
                ‹
              </button>
              <button className="btn ghost sq" onClick={() => onStepDelta(1)} aria-label={ui.next}>
                ›
              </button>
            </div>
            <div className="dots">
              {copy.services.map((s, j) => (
                <i
                  key={s.t}
                  className={j === service ? 'on' : ''}
                  role="presentation"
                  onClick={() => onSelect(j)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2 · Fitur */}
      <section className={pgClass(2)} data-side="R" style={accent(hex(copy.products[0].c))}>
        <div className="pnl">
          <div className="sw" key={`feat-${feature}`}>
            <span className="eyebrow">
              {ui.featureEyebrow} {pad(feature + 1)} / {pad(copy.features.length)}
            </span>
            <h2>{feat.t}</h2>
            <dl>
              <div>
                <dt>{ui.featureFn}</dt>
                <dd>{feat.f}</dd>
              </div>
              <div>
                <dt>{ui.featureSell}</dt>
                <dd>{feat.s}</dd>
              </div>
              <div>
                <dt>{ui.featureBenefit}</dt>
                <dd>{feat.m}</dd>
              </div>
            </dl>
            <div className="chips">
              {copy.features.map((f, j) => (
                <button
                  key={f.t}
                  className={j === feature ? 'on' : ''}
                  onClick={() => onSelect(j)}
                  aria-label={`${ui.featureEyebrow} ${j + 1}`}
                >
                  {j + 1}
                </button>
              ))}
            </div>
            <div className="row">
              <button className="btn ghost sq" onClick={() => onStepDelta(-1)} aria-label={ui.prev}>
                ‹
              </button>
              <button className="btn ghost sq" onClick={() => onStepDelta(1)} aria-label={ui.next}>
                ›
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3 · Produk */}
      <section className={pgClass(3)} data-side="L" style={accent(hex(prod.c))}>
        <div className="pnl">
          <div className="sw" key={`prod-${product}`}>
            <span className="eyebrow">
              {ui.productEyebrow} · {pad(product + 1)}
            </span>
            <h2>{prod.t}</h2>
            <p className="lead">{prod.d}</p>
            <ul className="ck">
              {prod.b.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <div className="row">
              <button className="btn pri" onClick={() => onGoPage(5)}>
                {ui.productCta}
              </button>
              <button className="btn ghost sq" onClick={() => onStepDelta(-1)} aria-label={ui.prev}>
                ‹
              </button>
              <button className="btn ghost sq" onClick={() => onStepDelta(1)} aria-label={ui.next}>
                ›
              </button>
            </div>
            <div className="dots">
              {copy.products.map((p, j) => (
                <i
                  key={p.t}
                  className={j === product ? 'on' : ''}
                  role="presentation"
                  onClick={() => onSelect(j)}
                />
              ))}
            </div>
            <p className="note">{ui.productNote}</p>
          </div>
        </div>
      </section>

      {/* 4 · Proses */}
      <section className={pgClass(4)} data-side="L" style={accent(hex(copy.products[1].c))}>
        <div className="pnl">
          <div className="sw" key={`step-${step}`}>
            <span className="eyebrow">
              {ui.stepEyebrow} {step + 1} {lang === 'id' ? 'dari' : 'of'} {copy.steps.length}
            </span>
            <h2>{stp.t}</h2>
            <p className="lead">{stp.d}</p>
            <div className="fit">
              <b>{ui.stepResult}:</b> {stp.r}
            </div>
            <div className="row">
              <button className="btn ghost sq" onClick={() => onStepDelta(-1)} aria-label={ui.prev}>
                ‹
              </button>
              <button className="btn pri" onClick={() => onStepDelta(1)}>
                {lastStep ? ui.stepStart : ui.stepNext}
              </button>
            </div>
            <div className="dots">
              {copy.steps.map((s, j) => (
                <i key={s.t} className={j === step ? 'on' : ''} role="presentation" onClick={() => onSelect(j)} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5 · Kontak */}
      <section className={pgClass(5)} data-side="L" style={accent('#3fe0d0')}>
        <form className="pnl" onSubmit={onSubmit} autoComplete="off">
          <span className="eyebrow">{ui.contactEyebrow}</span>
          <h2>{ui.contactTitle}</h2>
          <p className="lead">{ui.contactLead}</p>
          <div className="loc">
            {ui.contactLocations.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
          <label>
            {ui.fieldName}
            <input
              value={form.name}
              required
              placeholder={ui.fieldNamePlaceholder}
              onChange={(e) => onFormChange('name', e.target.value)}
            />
          </label>
          <label>
            {ui.fieldNeed}
            <select value={form.need} onChange={(e) => onFormChange('need', e.target.value)}>
              {copy.services.map((s, i) => (
                <option key={s.t} value={String(i)}>
                  {s.t}
                </option>
              ))}
              <option value="x">{ui.fieldNeedOther}</option>
            </select>
          </label>
          <label>
            {ui.fieldMessage}
            <textarea
              value={form.message}
              placeholder={ui.fieldMessagePlaceholder}
              onChange={(e) => onFormChange('message', e.target.value)}
            />
          </label>
          <div className="row">
            <button className="btn pri" type="submit" style={{ background: 'var(--cop)' }}>
              {ui.contactSubmit}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
