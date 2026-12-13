import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Pencil, Play, RotateCcw, Sparkles } from 'lucide-react';
import {
  ArcsAnalyticsIcon,
  BrandLogo,
  GridDashboardIcon,
  HelpPinIcon,
  MailIcon,
  ReportsIcon,
  StaggeredMenuIcon,
} from './components/Icons';
import { KpiCards } from './components/KpiCards';
import { SalesSplineChart } from './components/SalesSplineChart';
import { SecondaryViews } from './components/SecondaryViews';
import {
  DEFAULT_CONSOLIDATED_TITLE,
  LOOP_SEQUENCE,
  NavTab,
  PeriodKey,
  QuarterData,
  QuarterKey,
  buildConsolidatedData,
  computePointMetrics,
  createDefaultQuarters,
  generatePresetSeries,
} from './data/dashboardData';

const STORAGE_KEY = 'psdigilabs_q1_sales_v2';
const LOOP_INTERVAL_MS = 4000;

const SIDEBAR_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'messages', label: 'Feedback', icon: <MailIcon /> },
  { id: 'reports', label: 'Reports & CSV', icon: <ReportsIcon /> },
  { id: 'analytics', label: 'Channel Analytics', icon: <ArcsAnalyticsIcon /> },
  { id: 'dashboard', label: 'Dashboard', icon: <GridDashboardIcon /> },
  { id: 'help', label: 'Showcase Info', icon: <HelpPinIcon /> },
];

interface SavedPayload {
  quarters: Record<QuarterKey, QuarterData>;
  consolidatedTitle?: string;
}

function loadSavedState(): SavedPayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { quarters: createDefaultQuarters() };
    const parsed = JSON.parse(raw) as SavedPayload;
    if (parsed?.quarters?.Q1 && Array.isArray(parsed.quarters.Q1.points)) {
      return parsed;
    }
  } catch {
    // ignore invalid localStorage data
  }
  return { quarters: createDefaultQuarters() };
}

export function App() {
  const initialSaved = useMemo(() => loadSavedState(), []);
  const [quartersMap, setQuartersMap] = useState<Record<QuarterKey, QuarterData>>(
    initialSaved.quarters
  );
  const [consolidatedTitle, setConsolidatedTitle] = useState<string>(
    initialSaved.consolidatedTitle || DEFAULT_CONSOLIDATED_TITLE
  );
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [period, setPeriod] = useState<PeriodKey>('Q1');
  const [autoLoop, setAutoLoop] = useState<boolean>(true);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [replayKey, setReplayKey] = useState<number>(0);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [liveSim, setLiveSim] = useState<boolean>(false);
  const [simTick, setSimTick] = useState<number>(0);
  const popoverRef = useRef<HTMLDivElement>(null);

  const isEmbed = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return (
      new URLSearchParams(window.location.search).get('embed') === '1' ||
      window.self !== window.top
    );
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ quarters: quartersMap, consolidatedTitle })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [quartersMap, consolidatedTitle]);

  // Automatic non-stop Quarter-after-Quarter loop (Q1 -> Q2 -> Q3 -> Q4 -> ALL -> Q1 ...)
  useEffect(() => {
    if (!autoLoop || editMode || activeTab !== 'dashboard') return;

    const timer = window.setInterval(() => {
      setPeriod((prev) => {
        const idx = LOOP_SEQUENCE.indexOf(prev);
        return LOOP_SEQUENCE[(idx + 1) % LOOP_SEQUENCE.length];
      });
      setReplayKey((k) => k + 1);
    }, LOOP_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [autoLoop, editMode, activeTab, replayKey]);

  useEffect(() => {
    if (!liveSim || editMode) {
      setSimTick(0);
      return;
    }
    const timer = window.setInterval(() => {
      setSimTick((prev) => prev + 1);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [liveSim, editMode]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const baseData: QuarterData = useMemo(() => {
    if (period === 'ALL') {
      return buildConsolidatedData(quartersMap, consolidatedTitle);
    }
    return quartersMap[period];
  }, [quartersMap, period, consolidatedTitle]);

  const activeData: QuarterData = useMemo(() => {
    if (!liveSim || simTick === 0) return baseData;
    const wave = Math.round(Math.sin(simTick * 0.9) * 3);
    const wave2 = Math.round(Math.cos(simTick * 0.7) * 4);
    return {
      ...baseData,
      customerFeedback: Math.min(99, Math.max(40, baseData.customerFeedback + wave)),
      conversionRate: Math.min(98, Math.max(10, baseData.conversionRate + wave2)),
      newLeads: Math.max(2, baseData.newLeads + wave),
      goalCompletionPercent: Math.min(98, Math.max(10, baseData.goalCompletionPercent + wave2)),
      salesGrowthRate: Math.min(95, Math.max(5, baseData.salesGrowthRate + wave)),
      points: baseData.points.map((pt, idx) => {
        const delta = Math.round(Math.sin(simTick * 0.8 + idx * 0.6) * 5);
        return computePointMetrics(pt, pt.value + delta);
      }),
    };
  }, [baseData, liveSim, simTick]);

  const updateQuarter = (targetKey: QuarterKey, updater: (prev: QuarterData) => QuarterData) => {
    setQuartersMap((prev) => ({
      ...prev,
      [targetKey]: updater(prev[targetKey]),
    }));
  };

  const handleUpdateField = (
    field: keyof Omit<QuarterData, 'key' | 'title' | 'subtitle' | 'points'>,
    value: number
  ) => {
    if (period === 'ALL') {
      const currentVal = baseData[field];
      const diff = value - currentVal;
      const isSumField = field === 'newLeads' || field === 'weeklyLeads';
      const perQuarterDelta = isSumField ? Math.round(diff / 4) : diff;
      setQuartersMap((prev) => {
        const next = { ...prev };
        (['Q1', 'Q2', 'Q3', 'Q4'] as QuarterKey[]).forEach((qKey) => {
          const maxCap = isSumField ? 999 : 100;
          next[qKey] = {
            ...next[qKey],
            [field]: Math.max(0, Math.min(maxCap, next[qKey][field] + perQuarterDelta)),
          };
        });
        return next;
      });
      return;
    }

    updateQuarter(period, (prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUpdatePoint = (index: number, newValue: number) => {
    if (period === 'ALL') {
      const sampleIndices = [0, 4, 9, 14, 19, 24, 29];
      const qIndex = Math.floor(index / sampleIndices.length);
      const posInQuarter = index % sampleIndices.length;
      const qKeys: QuarterKey[] = ['Q1', 'Q2', 'Q3', 'Q4'];
      const targetQ = qKeys[qIndex];
      const targetPtIndex = sampleIndices[posInQuarter];
      if (!targetQ || targetPtIndex === undefined) return;
      updateQuarter(targetQ, (prev) => ({
        ...prev,
        points: prev.points.map((pt, i) =>
          i === targetPtIndex ? computePointMetrics(pt, newValue) : pt
        ),
      }));
      return;
    }

    updateQuarter(period, (prev) => ({
      ...prev,
      points: prev.points.map((pt, i) => (i === index ? computePointMetrics(pt, newValue) : pt)),
    }));
  };

  const handleApplyPreset = (preset: 'figma' | 'growth' | 'wave' | 'random') => {
    if (period === 'ALL') return;
    const series = generatePresetSeries(preset);
    updateQuarter(period, (prev) => ({
      ...prev,
      points: prev.points.map((pt, i) => computePointMetrics(pt, series[i] ?? pt.value)),
    }));
  };

  const handleSelectPeriod = (nextPeriod: PeriodKey) => {
    setAutoLoop(false);
    setPeriod(nextPeriod);
    setActiveTab('dashboard');
    setReplayKey((k) => k + 1);
  };

  const handleToggleEdit = () => {
    setActiveTab('dashboard');
    setEditMode((prev) => {
      const next = !prev;
      if (next) {
        setAutoLoop(false);
        setLiveSim(false);
      }
      return next;
    });
  };

  const handleReplay = () => {
    setActiveTab('dashboard');
    setReplayKey((k) => k + 1);
  };

  const handleResetAll = () => {
    setQuartersMap(createDefaultQuarters());
    setConsolidatedTitle(DEFAULT_CONSOLIDATED_TITLE);
    setEditMode(false);
    setLiveSim(false);
    setPeriod('Q1');
    setAutoLoop(true);
    setActiveTab('dashboard');
    setReplayKey((k) => k + 1);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleCardAction = (card: 'feedback' | 'leads' | 'profit') => {
    setAutoLoop(false);
    if (card === 'feedback') setActiveTab('messages');
    if (card === 'leads') setActiveTab('analytics');
    if (card === 'profit') setActiveTab('reports');
  };

  return (
    <div className={`dashboard-stage ${isEmbed ? 'is-embed' : ''}`}>
      {/* Interactive Showcase Bar */}
      <div className="showcase-controls" role="toolbar" aria-label="Interactive Showcase Controls">
        <div className="controls-group">
          {(['Q1', 'Q2', 'Q3', 'Q4'] as QuarterKey[]).map((q) => (
            <button
              key={q}
              type="button"
              className={`ctrl-pill ${period === q ? 'active' : ''}`}
              onClick={() => handleSelectPeriod(q)}
            >
              {q}
            </button>
          ))}
          <button
            type="button"
            className={`ctrl-pill ${period === 'ALL' ? 'active-purple' : ''}`}
            onClick={() => handleSelectPeriod('ALL')}
            title="Consolidated All-Quarters FY 2026 Report"
          >
            All (FY)
          </button>
        </div>

        <div className="controls-group">
          <button
            type="button"
            className={`ctrl-pill ${autoLoop && !editMode ? 'active-loop' : ''}`}
            onClick={() => {
              if (editMode) setEditMode(false);
              setActiveTab('dashboard');
              setAutoLoop((prev) => !prev);
            }}
            title={
              autoLoop
                ? 'Stop automatic quarter-by-quarter loop'
                : 'Play automatic quarter-by-quarter loop'
            }
          >
            {autoLoop && !editMode ? (
              <>
                <span className="loop-pulse-dot" />
                <Pause size={12} />
                <span>Stop Loop</span>
              </>
            ) : (
              <>
                <Play size={12} />
                <span>Auto Loop</span>
              </>
            )}
          </button>

          <button
            type="button"
            className={`ctrl-pill ${editMode ? 'active-purple' : ''}`}
            onClick={handleToggleEdit}
          >
            <Pencil size={13} />
            <span>{editMode ? 'Editing On' : 'Edit Data'}</span>
          </button>

          <button
            type="button"
            className="ctrl-pill"
            onClick={handleReplay}
            title="Replay entrance & chart animations"
          >
            <Sparkles size={13} />
            <span>Replay</span>
          </button>

          <button
            type="button"
            className="ctrl-pill"
            onClick={handleResetAll}
            title="Restore Figma Q1 baseline and restart loop"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className={`dashboard-shell ${editMode ? 'shell-editing' : ''}`}>
        {/* Floating Purple Pill Sidebar */}
        <aside className="sidebar-pill" aria-label="Dashboard Navigation">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                if (item.id !== 'dashboard') setAutoLoop(false);
                setActiveTab(item.id);
              }}
              aria-label={item.label}
              aria-current={activeTab === item.id ? 'page' : undefined}
            >
              {item.icon}
              <span className="sidebar-tooltip">{item.label}</span>
            </button>
          ))}
        </aside>

        {/* Top Header */}
        <header className="top-header">
          <button
            type="button"
            className="brand-btn"
            onClick={handleResetAll}
            title="Reset to Q1 Sales Report & Auto Loop"
          >
            <BrandLogo />
          </button>

          <div className="title-wrap">
            {editMode ? (
              <input
                type="text"
                className="report-title-input"
                value={activeData.title}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  if (period === 'ALL') {
                    setConsolidatedTitle(val);
                  } else {
                    updateQuarter(period, (prev) => ({
                      ...prev,
                      title: val,
                    }));
                  }
                }}
                aria-label="Edit report title"
                maxLength={36}
              />
            ) : (
              <h1
                className="report-title"
                onClick={handleToggleEdit}
                title="Click to edit title & metrics"
                style={{ cursor: 'pointer' }}
              >
                {activeData.title}
              </h1>
            )}
          </div>

          <nav className="header-nav" ref={popoverRef} aria-label="Header Navigation">
            <button
              type="button"
              className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Home
            </button>
            <button
              type="button"
              className={`nav-link ${activeTab === 'help' ? 'active' : ''}`}
              onClick={() => {
                setAutoLoop(false);
                setActiveTab('help');
              }}
            >
              Support
            </button>
            <button
              type="button"
              className={`nav-link ${menuOpen ? 'active' : ''}`}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              My Account
            </button>
            <button
              type="button"
              className="menu-icon-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open report controls"
              aria-expanded={menuOpen}
            >
              <StaggeredMenuIcon />
            </button>

            {menuOpen && (
              <div className="header-popover" role="dialog" aria-label="Dashboard Controls">
                <div className="popover-label">Quarter Period</div>
                <div className="quarter-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
                  {(['Q1', 'Q2', 'Q3', 'Q4', 'ALL'] as PeriodKey[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      className={`quarter-chip ${period === q ? 'active' : ''}`}
                      onClick={() => handleSelectPeriod(q)}
                    >
                      {q === 'ALL' ? 'All' : q}
                    </button>
                  ))}
                </div>

                <div className="popover-label">Interactive Modes</div>
                <div style={{ display: 'grid', gap: 8 }}>
                  <button
                    type="button"
                    className="popover-action"
                    onClick={() => {
                      if (editMode) setEditMode(false);
                      setAutoLoop((prev) => !prev);
                      setMenuOpen(false);
                    }}
                  >
                    <span>Auto-Loop Quarters</span>
                    <span className={`live-dot ${autoLoop && !editMode ? 'on' : ''}`} />
                  </button>
                  <button
                    type="button"
                    className="popover-action"
                    onClick={() => {
                      handleToggleEdit();
                      setMenuOpen(false);
                    }}
                  >
                    <span>Edit Mode (Sliders &amp; Drag)</span>
                    <span className={`live-dot ${editMode ? 'on' : ''}`} />
                  </button>
                  <button
                    type="button"
                    className="popover-action"
                    onClick={() => setLiveSim((prev) => !prev)}
                  >
                    <span>Live Stream Pulse</span>
                    <span className={`live-dot ${liveSim ? 'on' : ''}`} />
                  </button>
                  <button
                    type="button"
                    className="popover-action"
                    onClick={() => {
                      handleResetAll();
                      setMenuOpen(false);
                    }}
                  >
                    <span>Reset to Figma Q1 Baseline</span>
                    <span style={{ fontSize: 11, color: '#8b2df5', fontWeight: 700 }}>Q1</span>
                  </button>
                </div>
              </div>
            )}
          </nav>
        </header>

        {/* Main Content */}
        {activeTab === 'dashboard' ? (
          <main>
            <KpiCards
              data={activeData}
              editMode={editMode}
              replayKey={replayKey}
              onUpdateField={handleUpdateField}
              onCardAction={handleCardAction}
            />
            <SalesSplineChart
              points={activeData.points}
              quarterLabel={activeData.key}
              editMode={editMode}
              replayKey={replayKey}
              onUpdatePoint={handleUpdatePoint}
              onApplyPreset={handleApplyPreset}
            />
          </main>
        ) : (
          <main style={{ flex: 1, display: 'flex' }}>
            <SecondaryViews
              tab={activeTab}
              data={activeData}
              onBackToDashboard={() => setActiveTab('dashboard')}
            />
          </main>
        )}
      </div>

      <footer className="showcase-footer">
        <span>
          {editMode
            ? 'Edit Mode Active — drag sliders or chart nodes (auto-saved locally)'
            : `${activeData.subtitle}${autoLoop ? ' • Looping Q1 → Q2 → Q3 → Q4 → Consolidated' : ''}${liveSim ? ' • Live Pulse' : ''}`}
        </span>
        <span>
          Selected Work Showcase for{' '}
          <a href="https://www.psdigilabs.in" target="_blank" rel="noreferrer">
            www.psdigilabs.in
          </a>
        </span>
      </footer>
    </div>
  );
}

export default App;
