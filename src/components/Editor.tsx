import { growthEvent } from '../lib/growth-events';
import { useState, useEffect, useRef } from 'react';
import type { Pattern, Project } from '../lib/types';
import { patterns, palettes, getPattern } from '../data/patterns';
import { labelPoint, area } from '../lib/geometry';
import {
  initialProject,
  parseProject,
  fromMM,
  toMM,
  suggestColors,
  fileDownload,
} from '../lib/project';
import { site } from '../config/site';
import { exportSVG } from '../lib/svg';
import type { Paper } from '../lib/pdf';
import { parseDefinition } from '../lib/definition';
import '../styles/editor.css';
export default function Editor() {
  const [pattern, setPattern] = useState<Pattern>(patterns[0]);
  const [project, setProject] = useState<Project>(initialProject(pattern));
  const [past, setPast] = useState<Project[]>([]),
    [future, setFuture] = useState<Project[]>([]);
  const [selected, setSelected] = useState(0),
    [numbers, setNumbers] = useState(false),
    [mono, setMono] = useState(false),
    [outlines, setOutlines] = useState(true),
    [scene, setScene] = useState('light'),
    [unit, setUnit] = useState('in'),
    [zoom, setZoom] = useState(1),
    [pan, setPan] = useState({ x: 0, y: 0 }),
    [panMode, setPanMode] = useState(false);
  const [status, setStatus] = useState('Select a piece. Find its perfect color.'),
    [paper, setPaper] = useState<Paper>('Letter'),
    [overlap, setOverlap] = useState(10),
    [landscape, setLandscape] = useState(false),
    [busy, setBusy] = useState(false),
    [seed, setSeed] = useState(1),
    [tab, setTab] = useState('color');
  const [widthDraft, setWidthDraft] = useState(
    String(Number(fromMM(project.widthMM, unit).toFixed(2))),
  );
  useEffect(
    () => setWidthDraft(String(Number(fromMM(project.widthMM, unit).toFixed(2)))),
    [project.widthMM, unit],
  );
  const fileInput = useRef<HTMLInputElement>(null);
  const definitionInput = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const workerRef = useRef<Worker | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(location.search),
      p = getPattern(params.get('pattern') || '') || patterns[0];
    setPattern(p);
    let pr = initialProject(p);
    const shared = params.get('colors');
    if (shared) {
      const colors = shared.split(',').map((c) => '#' + c);
      try {
        pr = parseProject({ ...pr, colors }, p);
      } catch {
        setStatus('The shared palette was invalid. Showing original colors.');
      }
    }
    setProject(pr);
    return () => workerRef.current?.terminate();
  }, []);
  const update = (next: Project) => {
    setPast((s) => [...s.slice(-49), project]);
    setFuture([]);
    setProject(next);
  };
  const choosePattern = (id: string) => {
    const p = getPattern(id)!;
    setPattern(p);
    setProject(initialProject(p));
    setPast([]);
    setFuture([]);
    setSelected(0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    history.replaceState(null, '', `?pattern=${id}`);
    setStatus('New pattern ready. Your previous saved project is still on this device.');
  };
  const undo = () => {
    if (!past.length) return;
    setFuture((f) => [project, ...f]);
    setProject(past[past.length - 1]);
    setPast((p) => p.slice(0, -1));
  };
  const redo = () => {
    if (!future.length) return;
    setPast((p) => [...p, project]);
    setProject(future[0]);
    setFuture((f) => f.slice(1));
  };
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches('input,select,textarea')) return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });
  const save = () => {
    try {
      localStorage.setItem(`gp-project-${pattern.id}`, JSON.stringify(project));
      setStatus('Project saved on this device. Export a project file for a backup.');
    } catch {
      setStatus('Device storage is unavailable. Export a project file instead.');
    }
  };
  const restore = () => {
    try {
      const raw = localStorage.getItem(`gp-project-${pattern.id}`);
      if (!raw) {
        setStatus('No saved project for this pattern on this device.');
        return;
      }
      update(parseProject(JSON.parse(raw), pattern));
      setStatus('Saved project restored.');
    } catch {
      setStatus('The saved project could not be restored.');
    }
  };
  const importFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 100000) {
      setStatus('Project file is too large (100 KB maximum).');
      return;
    }
    try {
      const data = JSON.parse(await file.text());
      const p = getPattern(data.patternId) || (data.patternId === pattern.id ? pattern : undefined);
      if (!p) throw Error('Unknown pattern');
      const pr = parseProject(data, p);
      setPattern(p);
      setProject(pr);
      setPast([]);
      setFuture([]);
      setSelected(0);
      setStatus('Project imported.');
    } catch {
      setStatus('Invalid project file. Please import an unmodified Stainora JSON project.');
    }
    if (fileInput.current) fileInput.current.value = '';
  };
  const share = async () => {
    if (!getPattern(pattern.id)) {
      setStatus(
        'Sharing is available only for the public free library. Export your project file to keep this private design.',
      );
      return;
    }
    const url = new URL('/editor/', location.origin);
    url.searchParams.set('pattern', pattern.id);
    url.searchParams.set('colors', project.colors.map((c) => c.slice(1)).join(','));
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus('Palette link copied. It contains only the pattern ID and colors.');
    } catch {
      setStatus('Copy this palette link: ' + url.href);
    }
  };
  const downloadPDF = () => {
    if (busy) return;
    setBusy(true);
    growthEvent(pattern.free ? 'free_download_requested' : 'premium_download_requested', {
      format: 'pdf',
    });
    setStatus('Preparing your actual-size PDF…');
    const worker = new Worker(new URL('../workers/export.worker.ts', import.meta.url), {
      type: 'module',
    });
    workerRef.current = worker;
    worker.onmessage = (e) => {
      setBusy(false);
      worker.terminate();
      if (e.data.error) {
        setStatus('PDF failed: ' + e.data.error);
        return;
      }
      fileDownload(
        new Blob([e.data.bytes], { type: 'application/pdf' }),
        `${pattern.slug}-${paper}.pdf`,
      );
      growthEvent('file_generated', { format: 'pdf' });
      setStatus('PDF generated. Print at 100% and measure the calibration square.');
    };
    worker.onerror = () => {
      worker.terminate();
      setBusy(false);
      setStatus('Unable to create PDF. Try again or download SVG.');
    };
    worker.postMessage({ pattern, project, options: { paper, overlap, landscape, numbers, mono } });
  };
  const downloadPNG = async (shareCard = false) => {
    growthEvent(pattern.free ? 'free_download_requested' : 'premium_download_requested', {
      format: 'png',
    });
    setBusy(true);
    const svg = exportSVG(pattern, project, numbers, mono);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 2000;
      canvas.height = shareCard ? 3000 : 2000;
      const ctx = canvas.getContext('2d')!;
      if (shareCard) {
        ctx.fillStyle = '#faf8f2';
        ctx.fillRect(0, 0, 2000, 3000);
        ctx.fillStyle = '#28594e';
        ctx.textAlign = 'center';
        ctx.font = '100px Georgia';
        ctx.fillText(pattern.title, 1000, 270, 1800);
        ctx.drawImage(img, 150, 500, 1700, 1700);
        ctx.font = '60px sans-serif';
        ctx.fillText('My colors. My next glass project.', 1000, 2450, 1800);
        ctx.font = '72px Georgia';
        ctx.fillText('Stainora', 1000, 2640, 1800);
        ctx.font = '44px sans-serif';
        ctx.fillText(new URL(site.url).host, 1000, 2760, 1800);
        ctx.font = '34px sans-serif';
        ctx.fillText('Digital color study • review before cutting', 1000, 2880, 1800);
      } else ctx.drawImage(img, 0, 0, 2000, 2000);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw Error();
      growthEvent('file_generated', { format: 'png' });
      fileDownload(blob, `${pattern.slug}${shareCard ? '-my-colors-pin' : ''}.png`);
      setStatus(
        shareCard
          ? '2000 × 3000 share image generated locally with your colors.'
          : '2000 × 2000 PNG generated with a transparent background.',
      );
    } catch {
      setStatus('Image export failed. Try the SVG download.');
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  };
  const swatch = (color: string) =>
    update({ ...project, colors: project.colors.map((c, i) => (i === selected ? color : c)) });
  return (
    <div className="editor-shell">
      <div className="editor-topbar">
        <div>
          <a
            href={getPattern(pattern.id) ? `/patterns/${pattern.slug}/` : '/patterns/'}
            className="back-link"
          >
            ← Pattern library
          </a>
          <h1>
            {pattern.title}
            <span> / Your color studio</span>
          </h1>
        </div>
        <div className="editor-top-actions">
          <button className="button secondary small" onClick={save}>
            Save project
          </button>
          <button className="button small" onClick={() => setTab('export')}>
            Print & download →
          </button>
        </div>
      </div>
      <div className="editor-main">
        <aside className="editor-sidebar">
          <label className="field-label" htmlFor="pattern-select">
            YOUR CANVAS
          </label>
          <select
            id="pattern-select"
            value={pattern.id}
            onChange={(e) => choosePattern(e.target.value)}
          >
            {!getPattern(pattern.id) && (
              <option value={pattern.id}>{pattern.title} · imported definition</option>
            )}
            {patterns.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} · {p.pieces.length} pieces
              </option>
            ))}
          </select>
          <div className="editor-tabs" role="tablist" aria-label="Studio tools">
            {['color', 'size', 'export'].map((t) => (
              <button
                key={t}
                id={`tab-${t}`}
                role="tab"
                tabIndex={tab === t ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const tabs = ['color', 'size', 'export'],
                      next = tabs[(tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
                    setTab(next);
                    document.getElementById(`tab-${next}`)?.focus();
                  }
                }}
                aria-selected={tab === t}
                aria-controls={`panel-${t}`}
                onClick={() => setTab(t)}
              >
                {t === 'export' ? 'Download' : t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          {tab === 'color' && (
            <section id="panel-color" role="tabpanel" aria-labelledby="tab-color">
              <h2>Make it your own.</h2>
              <p className="panel-description">A small change of color. A whole new feeling.</p>
              <label className="field-label" htmlFor="piece-select">
                SELECT A PIECE
              </label>
              <select
                id="piece-select"
                value={selected}
                onChange={(e) => setSelected(Number(e.target.value))}
              >
                {pattern.pieces.map((p, i) => (
                  <option key={p.id} value={i}>
                    Piece {i + 1}
                  </option>
                ))}
              </select>
              <div className="color-control">
                <input
                  type="color"
                  aria-label={`Color for piece ${selected + 1}`}
                  value={project.colors[selected]}
                  onChange={(e) => swatch(e.target.value)}
                />
                <div>
                  <b>Piece {selected + 1}</b>
                  <span>{project.colors[selected].toUpperCase()}</span>
                </div>
                <span className="color-area">
                  {(
                    (area(pattern.pieces[selected].points) * project.widthMM ** 2) /
                    1000000
                  ).toFixed(1)}{' '}
                  cm²
                </span>
              </div>
              <label className="field-label">A LITTLE PALETTE INSPIRATION</label>
              <div className="palette-list">
                {Object.entries(palettes).map(([name, colors]) => (
                  <button
                    key={name}
                    onClick={() => {
                      update({
                        ...project,
                        colors: pattern.pieces.map(
                          (_, i) => colors[(i * 3 + Math.floor(i / 2)) % colors.length],
                        ),
                      });
                      setStatus(`${name} palette applied.`);
                    }}
                  >
                    <span>{name}</span>
                    <span className="palette-dots">
                      {colors.map((c) => (
                        <i key={c} style={{ background: c }} />
                      ))}
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="button secondary full"
                onClick={() => {
                  update({ ...project, colors: suggestColors(pattern, seed) });
                  setSeed((s) => s + 1);
                  setStatus('A fresh harmonious palette, generated in your browser.');
                }}
              >
                ✧ Surprise me with color
              </button>
              <div className="panel-divider" />
              <label className="field-label">YOUR MATERIAL COLORS</label>
              <div className="material-swatches">
                {[...new Set(project.colors)].map((c) => (
                  <button
                    title={c}
                    key={c}
                    aria-label={`Apply ${c} to selected piece`}
                    style={{ background: c }}
                    onClick={() => swatch(c)}
                  />
                ))}
              </div>
              <p className="fine-print">
                Screen colors are an approximation. Real glass changes with texture, thickness and
                light.
              </p>
            </section>
          )}
          {tab === 'size' && (
            <section id="panel-size" role="tabpanel" aria-labelledby="tab-size">
              <h2>A perfect fit.</h2>
              <p className="panel-description">Keep the proportions. Find your size.</p>
              <label className="field-label" htmlFor="unit">
                UNITS
              </label>
              <select id="unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
                <option value="in">Inches</option>
                <option value="cm">Centimeters</option>
                <option value="mm">Millimeters</option>
              </select>
              <label className="field-label" htmlFor="pattern-width">
                PATTERN WIDTH
              </label>
              <input
                id="pattern-width"
                type="number"
                min={fromMM(80, unit)}
                max={fromMM(1200, unit)}
                step={unit === 'mm' ? 1 : 0.1}
                value={widthDraft}
                onChange={(e) => setWidthDraft(e.target.value)}
                onBlur={() => {
                  const value = toMM(Number(widthDraft), unit);
                  if (value >= 80 && value <= 1200) update({ ...project, widthMM: value });
                  else {
                    setWidthDraft(String(Number(fromMM(project.widthMM, unit).toFixed(2))));
                    setStatus(
                      'Choose a width between 80 and 1200 millimeters, or the equivalent in your selected unit.',
                    );
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur();
                }}
              />
              <p className="fine-print">
                Height: {fromMM(project.widthMM, unit).toFixed(2)} {unit} · proportions locked
              </p>
              {project.widthMM < pattern.minWidthMM && (
                <p className="notice">
                  Below the 250 mm digital screening size. Pieces and tips become harder to cut.
                  Fabrication review is required.
                </p>
              )}
              <label className="field-label">ORIENTATION</label>
              <div className="inline-tools">
                <button
                  className="button secondary"
                  onClick={() => update({ ...project, rotation: (project.rotation + 90) % 360 })}
                >
                  Rotate 90°
                </button>
                <button
                  className="button secondary"
                  aria-pressed={project.mirror}
                  onClick={() => update({ ...project, mirror: !project.mirror })}
                >
                  Mirror {project.mirror ? '✓' : ''}
                </button>
              </div>
              <label className="field-label" htmlFor="seam">
                PREVIEW SEAM WIDTH
              </label>
              <input
                id="seam"
                type="range"
                min="0.1"
                max="2"
                step="0.05"
                value={project.seam}
                onChange={(e) => update({ ...project, seam: Number(e.target.value) })}
              />
              <p className="fine-print">
                Visual preview only. Exports use thin boundaries; allow for your foil or came
                technique.
              </p>
              <div className="panel-divider" />
              <h3>Keep your project</h3>
              <button className="button full" onClick={save}>
                Save on this device
              </button>
              <button className="button secondary full" onClick={restore}>
                Restore saved project
              </button>
              <div className="inline-tools">
                <button
                  className="button secondary small"
                  onClick={() => {
                    fileDownload(
                      new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }),
                      `${pattern.slug}-project.json`,
                    );
                    setStatus('Project file exported. Keep it as a backup.');
                  }}
                >
                  Export project
                </button>
                <button
                  className="button secondary small"
                  onClick={() => fileInput.current?.click()}
                >
                  Import project
                </button>
              </div>
              <button
                className="button secondary full"
                onClick={() => definitionInput.current?.click()}
              >
                Open purchased definition
              </button>
              <input
                type="file"
                ref={definitionInput}
                accept=".json,application/json"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 200000) {
                    setStatus('Definition is too large (200 KB maximum).');
                    return;
                  }
                  try {
                    const p = parseDefinition(JSON.parse(await file.text()));
                    setPattern(p);
                    setProject(initialProject(p));
                    setPast([]);
                    setFuture([]);
                    setSelected(0);
                    setStatus(
                      'Definition validated and opened locally. Review its construction notes before use.',
                    );
                  } catch {
                    setStatus(
                      'Invalid pattern definition. Only bounded, validated polygon data is accepted.',
                    );
                  }
                  e.target.value = '';
                }}
              />
              <input
                type="file"
                ref={fileInput}
                accept=".json,application/json"
                hidden
                onChange={(e) => importFile(e.target.files?.[0])}
              />
            </section>
          )}
          {tab === 'export' && (
            <section id="panel-export" role="tabpanel" aria-labelledby="tab-export">
              <h2>From screen to sunlight.</h2>
              <p className="panel-description">Free downloads. Made right here in your browser.</p>
              <label className="field-label" htmlFor="paper">
                PAPER SIZE
              </label>
              <select id="paper" value={paper} onChange={(e) => setPaper(e.target.value as Paper)}>
                <option value="Letter">US Letter · 8.5 × 11 in</option>
                <option value="A4">A4 · 210 × 297 mm</option>
                <option value="A3">A3 · 297 × 420 mm</option>
              </select>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={landscape}
                  onChange={(e) => setLandscape(e.target.checked)}
                />{' '}
                Landscape pages
              </label>
              <label className="field-label" htmlFor="overlap">
                TILE OVERLAP · {overlap} MM
              </label>
              <input
                id="overlap"
                type="range"
                min="0"
                max="20"
                value={overlap}
                onChange={(e) => setOverlap(Number(e.target.value))}
              />
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={numbers}
                  onChange={(e) => setNumbers(e.target.checked)}
                />{' '}
                Number every piece
              </label>
              <label className="checkbox">
                <input type="checkbox" checked={mono} onChange={(e) => setMono(e.target.checked)} />{' '}
                Black & white cutting template
              </label>
              <button className="button full" onClick={downloadPDF} disabled={busy}>
                {busy ? 'Preparing…' : 'Download actual-size PDF ↓'}
              </button>
              <p className="fine-print">
                Automatically tiled when needed. Includes alignment marks, a calibration square and
                color reference.
              </p>
              <div className="inline-tools">
                <button
                  className="button secondary"
                  onClick={() => {
                    fileDownload(
                      new Blob([exportSVG(pattern, { ...project, seam: 0.1 }, numbers, mono)], {
                        type: 'image/svg+xml',
                      }),
                      `${pattern.slug}.svg`,
                    );
                    growthEvent(
                      pattern.free ? 'free_download_requested' : 'premium_download_requested',
                      { format: 'svg' },
                    );
                    growthEvent('file_generated', { format: 'svg' });
                    setStatus('SVG generated with physical millimeter dimensions.');
                  }}
                >
                  SVG ↓
                </button>
                <button className="button secondary" onClick={() => downloadPNG()} disabled={busy}>
                  PNG ↓
                </button>
                <button
                  className="button secondary"
                  onClick={() => downloadPNG(true)}
                  disabled={busy}
                >
                  Pinterest image ↓
                </button>
              </div>
              <div className="notice">
                Print at <b>100% / Actual size</b>. Turn off “Fit to page.” Measure the 25.4 mm
                calibration square before cutting.
              </div>
              <p className="fine-print">
                Digitally validated. Not physically tested.{' '}
                <a href="/license/">Personal & small-scale handmade license</a>.
              </p>
            </section>
          )}
        </aside>
        <div className="workspace">
          <div className="workspace-toolbar">
            <div>
              <button
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
                disabled={!past.length}
                onClick={undo}
              >
                ↶
              </button>
              <button
                title="Redo (Ctrl+Shift+Z)"
                aria-label="Redo"
                disabled={!future.length}
                onClick={redo}
              >
                ↷
              </button>
              <button
                className="reset-button"
                onClick={() => {
                  update(initialProject(pattern));
                  setStatus('Original pattern restored. Undo is available.');
                }}
              >
                Reset
              </button>
            </div>
            <div>
              <button
                className={numbers ? 'active' : ''}
                aria-label="Toggle piece numbers"
                aria-pressed={numbers}
                onClick={() => setNumbers(!numbers)}
              >
                123
              </button>
              <button
                aria-label="Toggle outlines"
                aria-pressed={outlines}
                onClick={() => setOutlines(!outlines)}
              >
                ◈
              </button>
              <button onClick={share}>Share →</button>
            </div>
          </div>
          <div
            className={`pattern-canvas scene-${scene}`}
            onPointerDown={(e) => {
              if (!panMode) return;
              drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current)
                setPan({
                  x: drag.current.px + e.clientX - drag.current.x,
                  y: drag.current.py + e.clientY - drag.current.y,
                });
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            style={{ touchAction: panMode ? 'none' : 'auto' }}
          >
            <span className="canvas-label">
              {scene === 'window'
                ? 'BACKLIT PREVIEW · VISUAL APPROXIMATION'
                : 'YOUR CREATIVE SPACE'}
            </span>
            <svg
              viewBox="-4 -4 108 108"
              className="editable-pattern"
              role="group"
              aria-label={`${pattern.title} editable stained glass pattern`}
              style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }}
            >
              <g
                transform={`translate(50 50) rotate(${project.rotation}) scale(${project.mirror ? -1 : 1} 1) translate(-50 -50)`}
              >
                {pattern.pieces.map((piece, i) => (
                  <polygon
                    key={piece.id}
                    points={piece.points.map((p) => p.join(',')).join(' ')}
                    fill={mono ? '#fff' : project.colors[i]}
                    stroke={outlines ? '#273c35' : 'none'}
                    strokeWidth={project.seam}
                    strokeLinejoin="round"
                    tabIndex={panMode ? -1 : 0}
                    role="button"
                    aria-label={`Piece ${i + 1}, ${project.colors[i]}`}
                    aria-pressed={i === selected}
                    onClick={() => !panMode && setSelected(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelected(i);
                      }
                    }}
                    className={i === selected ? 'selected-piece' : ''}
                  />
                ))}
                {numbers &&
                  pattern.pieces.map((piece, i) => {
                    const [x, y] = labelPoint(piece.points);
                    return (
                      <text
                        key={i}
                        x={x}
                        y={y}
                        dominantBaseline="middle"
                        textAnchor="middle"
                        fontSize="3"
                        stroke="#fff"
                        strokeWidth=".65"
                        paintOrder="stroke"
                        fill="#172e26"
                        pointerEvents="none"
                        transform={`translate(${x} ${y}) scale(${project.mirror ? -1 : 1} 1) rotate(${-project.rotation}) translate(${-x} ${-y})`}
                      >
                        {i + 1}
                      </text>
                    );
                  })}
              </g>
            </svg>
            <div className="zoom-tools">
              <button
                aria-label="Zoom out"
                disabled={zoom <= 0.6}
                onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
              >
                −
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button
                aria-label="Zoom in"
                disabled={zoom >= 3}
                onClick={() => setZoom((z) => Math.min(3, z + 0.2))}
              >
                +
              </button>
              <button
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
              >
                Fit
              </button>
              <button aria-pressed={panMode} onClick={() => setPanMode(!panMode)}>
                {panMode ? 'Pan ✓' : 'Pan'}
              </button>
            </div>
          </div>
          <div className="workspace-bottom">
            <span>
              {pattern.pieces.length} pieces <i>·</i> {fromMM(project.widthMM, unit).toFixed(1)} ×{' '}
              {fromMM(project.widthMM, unit).toFixed(1)} {unit}
            </span>
            <div className="scene-controls" aria-label="Preview background">
              {['light', 'dark', 'window', 'transparent'].map((s) => (
                <button
                  key={s}
                  title={`${s} background`}
                  aria-label={`${s} background`}
                  aria-pressed={scene === s}
                  className={`scene-dot ${s} ${scene === s ? 'active' : ''}`}
                  onClick={() => setScene(s)}
                />
              ))}
            </div>
            <span className="preview-note">Color & light are approximations</span>
          </div>
        </div>
      </div>
      <div className="editor-status" role="status" aria-live="polite">
        ✧ &nbsp;{status}
      </div>
      {!getPattern(pattern.id) && (
        <div className="notice">
          <b>Imported definition:</b> {pattern.notes}
          <br />
          {pattern.license}
        </div>
      )}
      <div className="editor-disclaimer">
        <span>Made to explore. Review before you cut.</span> Every pattern is digitally validated,
        not physically tested.{' '}
        <a href="/guides/reading-a-pattern/">Understand the pattern notes →</a>
      </div>
    </div>
  );
}
