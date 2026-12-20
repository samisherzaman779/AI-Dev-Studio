'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Check, Copy, Play, RotateCcw } from 'lucide-react';
import { labPresets, type LabNode, type NodeTone } from '@/data/studio';
import styles from './AgentLab.module.css';

type ViewMode = 'graph' | 'trace' | 'code';
type RunStatus = 'idle' | 'running' | 'done';

const toneVars: Record<NodeTone, string> = {
  blue: 'var(--p-blue)',
  yellow: 'var(--p-yellow)',
  teal: 'var(--p-teal)',
  pink: 'var(--p-pink)',
  green: 'var(--p-mint)',
  orange: 'var(--p-orange)',
};

const positions: Record<string, { x: number; y: number; w: number; h: number }> = {
  ingress: { x: 20, y: 176, w: 160, h: 92 },
  planner: { x: 228, y: 176, w: 170, h: 92 },
  retriever: { x: 230, y: 24, w: 166, h: 88 },
  tools: { x: 230, y: 330, w: 166, h: 88 },
  guardrail: { x: 520, y: 76, w: 170, h: 92 },
  action: { x: 520, y: 276, w: 170, h: 92 },
};

const graphTitles: Record<string, Record<string, [string, string]>> = {
  support: {
    ingress: ['Intake', 'Webhook'],
    planner: ['AI planner', 'LangGraph'],
    retriever: ['Policy RAG', 'Hybrid search'],
    tools: ['Order API', 'Live API'],
    guardrail: ['Guardrail', 'Policy gate'],
    action: ['Resolve', 'Reply / route'],
  },
  ops: {
    ingress: ['Doc intake', 'Inbox / S3'],
    planner: ['Extractor', 'Typed schema'],
    retriever: ['Vendor RAG', 'Terms lookup'],
    tools: ['ERP match', 'PO reconcile'],
    guardrail: ['Approval', 'Policy gate'],
    action: ['ERP post', 'Idempotent'],
  },
  intel: {
    ingress: ['Sources', 'Registry'],
    planner: ['Researcher', 'Query plan'],
    retriever: ['RAG index', 'Dedupe + store'],
    tools: ['Scrapers', 'Playwright'],
    guardrail: ['Verifier', 'Claim check'],
    action: ['Briefing', 'Slack / API'],
  },
};

const edges = [
  { id: 'e1', d: 'M 180 222 H 228', step: 1 },
  { id: 'e2a', d: 'M 292 176 V 112', step: 2 },
  { id: 'e2b', d: 'M 334 268 V 330', step: 3 },
  { id: 'e3a', d: 'M 398 210 H 456 V 122 H 520', step: 4 },
  { id: 'e3b', d: 'M 605 168 V 276', step: 5 },
  { id: 'e4', d: 'M 690 122 H 714 V 322 H 690', step: 5 },
];

const pulsePaths = [
  'M 180 222 H 228',
  'M 398 210 H 456 V 122 H 520',
  'M 605 168 V 276',
];

export function AgentLab() {
  const [presetId, setPresetId] = useState<'support' | 'ops' | 'intel'>('support');
  const [view, setView] = useState<ViewMode>('graph');
  const [selectedId, setSelectedId] = useState('planner');
  const [status, setStatus] = useState<RunStatus>('done');
  const [activeStep, setActiveStep] = useState(5);
  const [runCount, setRunCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const preset = useMemo(() => labPresets.find((p) => p.id === presetId) ?? labPresets[0], [presetId]);
  const selectedNode = preset.nodes.find((node) => node.id === selectedId) ?? preset.nodes[0];
  const totalMs = preset.nodes.reduce((sum, node) => sum + node.durationMs, 0);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(media.matches);
    const handler = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    return () => timersRef.current.forEach((timer) => clearTimeout(timer));
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
  };

  const runSimulation = () => {
    clearTimers();
    setStatus('running');
    setActiveStep(0);
    setSelectedId(preset.nodes[0].id);
    const stepDelay = reduceMotion ? 90 : 460;

    preset.nodes.forEach((node, index) => {
      const timer = setTimeout(() => {
        setActiveStep(index);
        setSelectedId(node.id);
        if (index === preset.nodes.length - 1) {
          const finishTimer = setTimeout(() => {
            setStatus('done');
            setRunCount((count) => count + 1);
          }, reduceMotion ? 120 : 480);
          timersRef.current.push(finishTimer);
        }
      }, index * stepDelay);
      timersRef.current.push(timer);
    });
  };

  const selectPreset = (id: 'support' | 'ops' | 'intel') => {
    clearTimers();
    const next = labPresets.find((item) => item.id === id) ?? labPresets[0];
    setPresetId(id);
    setSelectedId(next.nodes[1]?.id ?? next.nodes[0].id);
    setActiveStep(next.nodes.length - 1);
    setStatus('done');
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(preset.code);
    } catch {
      const area = document.createElement('textarea');
      area.value = preset.code;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const toneStyle = (node: LabNode) => ({ '--tone': toneVars[node.tone] }) as CSSProperties;
  const viewIndex = view === 'graph' ? 0 : view === 'trace' ? 1 : 2;

  return (
    <div className={styles.lab} aria-label="Interactive AI system architecture simulator">
      <div className={styles.topbar}>
        <div className={styles.topbarLeft}>
          <span className="live-dot" aria-hidden="true" />
          <span>SYSTEM LAB // LIVE BLUEPRINT</span>
        </div>
        <span className={styles.topbarRight}>INTERACTIVE · CLICK NODES</span>
      </div>

      <div className={styles.presetBar} role="group" aria-label="Simulation scenario">
        {labPresets.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => selectPreset(item.id)}
            className={`${styles.presetBtn} ${presetId === item.id ? styles.presetActive : ''}`}
            aria-pressed={presetId === item.id}
          >
            {item.tabLabel}
          </button>
        ))}
      </div>

      <div className={styles.intro}>
        <p className={`mono-label ${styles.eyebrow}`}>{preset.label}</p>
        <h2 className={styles.headline}>{preset.headline}</h2>
        <p className={styles.summary}>{preset.summary}</p>
      </div>

      <div className={styles.controls}>
        <div className={styles.viewSwitch} role="tablist" aria-label="Simulator view">
          <span
            className={styles.switchThumb}
            style={{ transform: `translateX(${viewIndex * 100}%)` }}
            aria-hidden="true"
          />
          {(['graph', 'trace', 'code'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              id={`lab-tab-${mode}`}
              aria-selected={view === mode}
              aria-controls={`lab-panel-${mode}`}
              className={`${styles.viewTab} ${view === mode ? styles.viewTabActive : ''}`}
              onClick={() => setView(mode)}
            >
              {mode === 'graph' ? 'Graph' : mode === 'trace' ? 'Trace' : 'Code'}
            </button>
          ))}
        </div>

        <button type="button" className={styles.runBtn} onClick={runSimulation} disabled={status === 'running'}>
          {status === 'running' ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={15} fill="currentColor" aria-hidden="true" />}
          {status === 'running' ? `Running ${activeStep + 1}/6…` : preset.runLabel}
        </button>
      </div>

      {view === 'graph' && (
        <div
          className={styles.viewport}
          role="tabpanel"
          id="lab-panel-graph"
          aria-labelledby="lab-tab-graph"
        >
          <div className={styles.desktopGraph}>
            <svg className={styles.graphSvg} viewBox="0 0 760 482" role="group" aria-label={`${preset.label} architecture graph`}>
              <defs>
                <marker id="arrow-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#8e8d8a" />
                </marker>
                <marker id="arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#ffd97d" />
                </marker>
              </defs>

              <text x="24" y="24" fill="#777774" fontSize="15" fontFamily="var(--font-mono)" letterSpacing="2">
                TOPOLOGY / {preset.id.toUpperCase()}-V2.4
              </text>
              <text x="736" y="24" textAnchor="end" fill="#777774" fontSize="16" fontFamily="var(--font-mono)">
                LAT {totalMs}ms
              </text>

              {edges.map((edge) => {
                const lit = status !== 'running' || activeStep >= edge.step || (edge.id === 'e1' && activeStep >= 0);
                return (
                  <path
                    key={edge.id}
                    d={edge.d}
                    className={`${styles.edge} ${lit ? styles.edgeActive : ''}`}
                    markerEnd={`url(#${lit ? 'arrow-active' : 'arrow-head'})`}
                  />
                );
              })}

              <path d="M 605 368 V 464 H 100 V 268" className={styles.feedbackEdge} markerEnd="url(#arrow-head)" />
              <rect x="205" y="449" width="220" height="30" rx="15" fill="#191919" stroke="#41414e" />
              <text x="315" y="470" textAnchor="middle" fill="#cbc6b9" fontSize="17" fontFamily="var(--font-mono)">
                RETRY / HUMAN LOOP
              </text>

              {status !== 'running' && !reduceMotion &&
                pulsePaths.map((path, index) => (
                  <circle key={path} r="4.5" fill={index === 1 ? '#aaf7b3' : '#ffd97d'} opacity="0.9">
                    <animateMotion dur={`${3.2 + index * 0.7}s`} begin={`${index * -1.1}s`} repeatCount="indefinite" path={path} />
                  </circle>
                ))}

              {status === 'running' && !reduceMotion && (
                <circle r="7" fill="#ffd97d">
                  <animateMotion
                    dur="0.8s"
                    repeatCount="indefinite"
                    path={edges[Math.min(Math.max(activeStep, 0), edges.length - 1)].d.replaceAll(' H 690', '')}
                  />
                </circle>
              )}

              {preset.nodes.map((node, index) => {
                const pos = positions[node.id];
                const [title, sub] = graphTitles[preset.id][node.id];
                const isSelected = selectedId === node.id;
                const isRunning = status === 'running' && activeStep === index;
                const isComplete = status === 'done' || activeStep >= index;
                return (
                  <g
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${node.title}: ${node.subtitle}`}
                    aria-pressed={isSelected}
                    className={`${styles.nodeGroup} ${isSelected ? styles.nodeSelected : ''} ${isRunning ? styles.nodeRunning : ''} ${isComplete ? styles.nodeComplete : ''}`}
                    style={toneStyle(node)}
                    onClick={() => setSelectedId(node.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelectedId(node.id);
                      }
                    }}
                  >
                    <rect x={pos.x} y={pos.y} width={pos.w} height={pos.h} rx="14" className={styles.nodeShell} />
                    <rect x={pos.x + 14} y={pos.y + 16} width="10" height="10" rx="5" fill={`var(--tone)`} />
                    <text x={pos.x + 31} y={pos.y + 26} fill={toneVars[node.tone]} fontSize="18" fontFamily="var(--font-mono)" fontWeight="600">
                      {node.short.split(' / ')[0]}
                    </text>
                    <circle cx={pos.x + pos.w - 19} cy={pos.y + 21} r="4" className={styles.statusPort} fill={toneVars[node.tone]} />
                    <text x={pos.x + 16} y={pos.y + 56} fill="#f6f6f7" fontSize="23" fontFamily="var(--font-sans)" fontWeight="600" letterSpacing="-0.4">
                      {title}
                    </text>
                    <text x={pos.x + 16} y={pos.y + 79} fill="#cbc6b9" fontSize="18" fontFamily="var(--font-mono)">
                      {sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className={styles.mobileFlow} aria-label={`${preset.label} workflow nodes`}>
            {preset.nodes.map((node, index) => {
              const isSelected = selectedId === node.id;
              const isRunning = status === 'running' && activeStep === index;
              return (
                <button
                  key={node.id}
                  type="button"
                  style={toneStyle(node)}
                  className={`${styles.mobileNode} ${isSelected ? styles.mobileNodeSelected : ''} ${isRunning ? styles.mobileNodeRunning : ''}`}
                  onClick={() => setSelectedId(node.id)}
                  aria-pressed={isSelected}
                >
                  <span className={styles.mobileNodeNum}>0{index + 1}</span>
                  <span>
                    <span className={styles.mobileNodeTitle}>{node.title}</span>
                    <span className={styles.mobileNodeSub}>{node.subtitle}</span>
                  </span>
                  <span className={styles.statusPort} style={{ opacity: 1 }} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <div className={styles.graphLegend}>
            <span>Tap a node to inspect its contract</span>
            <span style={{ color: '#ffd97d' }}>HITL ENABLED</span>
          </div>
        </div>
      )}

      {view === 'trace' && (
        <div
          className={`${styles.viewport} ${styles.traceWrap}`}
          role="tabpanel"
          id="lab-panel-trace"
          aria-labelledby="lab-tab-trace"
        >
          <div className={styles.traceSummary}>
            <span>TRACE ID · SIM-{String(2026 + runCount).slice(-4)}</span>
            <span>{totalMs}ms SIMULATED · 6/6 SPANS</span>
          </div>
          <div className={styles.traceList}>
            {preset.nodes.map((node, index) => {
              const visible = status !== 'running' || index <= activeStep;
              const current = status === 'running' && index === activeStep;
              return (
                <div
                  key={node.id}
                  className={`${styles.traceRow} ${visible ? styles.traceRowVisible : ''} ${current ? styles.traceRowCurrent : ''}`}
                  style={{ ...toneStyle(node), ['--bar-scale' as string]: Math.max(0.14, node.durationMs / 950) }}
                >
                  <div className={styles.traceRowHead}>
                    <span>
                      <span style={{ color: toneVars[node.tone], marginRight: 8 }} className="mono">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {node.title}
                    </span>
                    <span className={styles.traceDuration}>{visible ? `${node.durationMs}ms` : 'queued'}</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{ transform: `scaleX(${visible ? Math.max(0.14, node.durationMs / 950) : 0.04})` }} />
                  </div>
                  <p className={styles.traceDetail}>{visible ? node.traceDetail : 'Waiting for upstream span…'}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === 'code' && (
        <div
          className={`${styles.viewport} ${styles.codeWrap}`}
          role="tabpanel"
          id="lab-panel-code"
          aria-labelledby="lab-tab-code"
        >
          <div className={styles.codeToolbar}>
            <span>{preset.codeFile} · reference pattern</span>
            <button type="button" className={styles.copyBtn} onClick={copyCode}>
              {copied ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Check size={14} aria-hidden="true" /> Copied
                </span>
              ) : (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Copy size={14} aria-hidden="true" /> Copy code
                </span>
              )}
            </button>
          </div>
          <pre className={styles.pre}>
            {preset.code.split('\n').map((line, index) => (
              <span key={`${preset.id}-${index}`} className={styles.codeLine}>
                <span className={styles.lineNo}>{String(index + 1).padStart(2, '0')}</span>
                <span>{line || ' '}</span>
              </span>
            ))}
          </pre>
        </div>
      )}

      <div className={styles.inspector} style={toneStyle(selectedNode)} aria-live="polite">
        <div className={styles.inspectorTop}>
          <span className={styles.categoryPill}>{selectedNode.category}</span>
          <span className={styles.inspectorIndex}>NODE INSPECTOR</span>
        </div>
        <h3 className={styles.inspectorTitle}>{selectedNode.title}</h3>
        <p className={styles.inspectorDesc}>{selectedNode.description}</p>
        <div className={styles.ioGrid}>
          <div>
            <span className={styles.ioLabel}>INPUT CONTRACT</span>
            <span className={styles.ioValue}>{selectedNode.input}</span>
          </div>
          <div>
            <span className={styles.ioLabel}>OUTPUT CONTRACT</span>
            <span className={styles.ioValue}>{selectedNode.output}</span>
          </div>
        </div>
      </div>

      <div className={styles.footerBar}>
        <span>SIMULATED RUNTIME · NO EXTERNAL CALLS</span>
        <span className={styles.runStateText} aria-live="polite">
          {status === 'running' ? `● EXECUTING ${selectedNode.title.toUpperCase()}` : `✓ READY · ${runCount} RUN${runCount === 1 ? '' : 'S'} COMPLETED`}
        </span>
      </div>
    </div>
  );
}
