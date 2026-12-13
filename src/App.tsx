import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pencil, Play, RotateCcw, Sparkles, Square } from 'lucide-react';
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
  NavTab,
  QuarterData,
  QuarterKey,
  computePointMetrics,
  createDefaultQuarters,
  generatePresetSeries,
} from './data/dashboardData';

const STORAGE_KEY = 'psdigilabs_q1_sales_v1';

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

function loadSavedQuarters(): Record<QuarterKey, QuarterData> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultQuarters();
    const parsed = JSON.parse(raw) as Record<QuarterKey, QuarterData>;
    if (parsed && parsed.Q1 && Array.isArray(parsed.Q1.points)) {
      return parsed;
    }
  } catch {
    // ignore invalid localStorage data
  }
  return createDefaultQuarters();
}

export function App() {
  const [quartersMap, setQuartersMap] = useState<Record<QuarterKey, QuarterData>>(loadSavedQuarters);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [quarter, setQuarter] = useState<QuarterKey>('Q1');
  const [editMode, setEditMode] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [liveSim, setLiveSim] = useState(false);
  const [simTick, setSimTick] = useState(0);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quartersMap));
    } catch {
      // ignore storage quota errors
    }
  }, [quartersMap]);

  useEffect(() => {
    if (!liveSim) {
      setSimTick(0);
      return;
    }
    const timer = window.setInterval(() => {
      setSimTick((prev) => prev + 1);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [liveSim]);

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

  const activeData: QuarterData = useMemo(() => {
    const base = quartersMap[quarter];
    if (!liveSim || simTick === 0) return base;
    const wave = Math.round(Math.sin(simTick * 0.9) * 3);
    const wave2 = Math.round(Math.cos(simTick * 0.7) * 4);
    return {
      ...base,
      customerFeedback: Math.min(99, Math.max(40, base.customerFeedback + wave)),
      conversionRate: Math.min(98, Math.max(10, base.conversionRate + wave2)),
      newLeads: Math.max(2, base.newLeads + wave),
      goalCompletionPercent: Math.min(98, Math.max(10, base.goalCompletionPercent + wave2)),
      salesGrowthRate: Math.min(95, Math.max(5, base.salesGrowthRate + wave)),
      points: base.points.map((pt, idx) => {
        const delta = Math.round(Math.sin(simTick * 0.8 + idx * 0.6) * 5);
        return computePointMetrics(pt, pt.value + delta);
      }),
    };
  }, [quartersMap, quarter, liveSim, simTick]);

  const updateQuarter = (updater: (prev: QuarterData) => QuarterData) => {
    setQuartersMap((prev) => ({
      ...prev,
      [quarter]: updater(prev[quarter]),
    }));
  };

  const handleUpdateField = (
    field: keyof Omit<QuarterData, 'key' | 'title' | 'subtitle' | 'points'>,
    value: number
  ) => {
    updateQuarter((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUpdatePoint = (index: number, newValue: number) => {
    updateQuarter((prev) => ({
      ...prev,
      points: prev.points.map((pt, i) => (i === index ? computePointMetrics(pt, newValue) : pt)),
    }));
  };

  const handleApplyPreset = (preset: 'figma' | 'growth' | 'wave' | 'random') => {
    const series = generatePresetSeries(preset);
    updateQuarter((prev) => ({
      ...prev,
      points: prev.points.map((pt, i) => computePointMetrics(pt, series[i] ?? pt.value)),
    }));
  };

  const handleResetAll = () => {
    const fresh = createDefaultQuarters();
    setQuartersMap(fresh);
    setQuarter('Q1');
    setLiveSim(false);
    setReplayKey((k) => k + 1);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleCardAction = (card: 'feedback' | 'leads' | 'profit') => {
    if (card === 'feedback') setActiveTab('messages');
    if (card === 'leads') setActiveTab('analytics');
    if (card === 'profit') setActiveTab('reports');
  };

  return (
    <div className="dashboard-stage">
      {/* Interactive Showcase Bar */}
      <div className="showcase-controls" role="toolbar" aria-label="Interactive Showcase Controls">
        <div className="controls-group">
          {(['Q1', 'Q2', 'Q3', 'Q4'] as QuarterKey[]).map((q) => (
            <button
              key={q}
              type="button"
              className={`ctrl-pill ${quarter === q ? 'active' : ''}`}
              onClick={() => {
                setQuarter(q);
                setActiveTab('dashboard');
              }}
            >
              {q}
            </button>
          ))}
        </div>

        <div className="controls-group">
          <button
            type="button"
            className={`ctrl-pill ${editMode ? 'active-purple' : ''}`}
            onClick={() => {
              setActiveTab('dashboard');
              setEditMode((prev) => !prev);
            }}
          >
            <Pencil size={13} />
            <span>{editMode ? 'Editing On' : 'Edit Data'}</span>
          </button>

          <button
            type="button"
            className={`ctrl-pill ${liveSim ? 'active-live' : ''}`}
            onClick={() => setLiveSim((prev) => !prev)}
          >
            {liveSim ? <Square size={12} /> : <Play size={12} />}
            <span>{liveSim ? 'Stop Live' : 'Live Pulse'}</span>
          </button>

          <button
            type="button"
            className="ctrl-pill"
            onClick={() => setReplayKey((k) => k + 1)}
            title="Replay entrance & chart animations"
          >
            <Sparkles size={13} />
            <span>Replay</span>
          </button>

          <button
            type="button"
            className="ctrl-pill"
            onClick={handleResetAll}
            title="Restore original Figma Q1 data"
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
              onClick={() => setActiveTab(item.id)}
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
            onClick={() => {
              setActiveTab('dashboard');
              setQuarter('Q1');
              setLiveSim(false);
              setReplayKey((k) => k + 1);
            }}
            title="Replay Q1 Sales Report"
          >
            <BrandLogo />
          </button>

          <div className="title-wrap">
            {editMode ? (
              <input
                type="text"
                className="report-title-input"
                value={activeData.title}
                onChange={(e) =>
                  updateQuarter((prev) => ({
                    ...prev,
                    title: e.target.value.toUpperCase(),
                  }))
                }
                aria-label="Edit report title"
                maxLength={32}
              />
            ) : (
              <h1
                className="report-title"
                onClick={() => setEditMode(true)}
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
              onClick={() => setActiveTab('help')}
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
                <div className="quarter-grid">
                  {(['Q1', 'Q2', 'Q3', 'Q4'] as QuarterKey[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      className={`quarter-chip ${quarter === q ? 'active' : ''}`}
                      onClick={() => setQuarter(q)}
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <div className="popover-label">Interactive Modes</div>
                <div style={{ display: 'grid', gap: 8 }}>
                  <button
                    type="button"
                    className="popover-action"
                    onClick={() => {
                      setEditMode((prev) => !prev);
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
                    <span>Live Pulse Animation</span>
                    <span className={`live-dot ${liveSim ? 'on' : ''}`} />
                  </button>
                  <button
                    type="button"
                    className="popover-action"
                    onClick={() => {
                      handleResetAll();
                      setActiveTab('dashboard');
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
            : `Live Interactive UI • ${activeData.subtitle}${liveSim ? ' • Live Pulse Active' : ''}`}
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
