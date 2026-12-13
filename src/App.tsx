import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { NavTab, QUARTERS, QuarterData, QuarterKey } from './data/dashboardData';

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

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [quarter, setQuarter] = useState<QuarterKey>('Q1');
  const [menuOpen, setMenuOpen] = useState(false);
  const [liveSim, setLiveSim] = useState(false);
  const [simDelta, setSimDelta] = useState(0);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!liveSim) {
      setSimDelta(0);
      return;
    }
    const timer = window.setInterval(() => {
      setSimDelta((prev) => (prev >= 4 ? -2 : prev + 1));
    }, 2400);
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
    const base = QUARTERS[quarter];
    if (!liveSim || simDelta === 0) return base;
    return {
      ...base,
      customerFeedback: Math.min(99, Math.max(60, base.customerFeedback + simDelta)),
      conversionRate: Math.min(98, Math.max(20, base.conversionRate + simDelta)),
      newLeads: Math.max(5, base.newLeads + simDelta),
      goalCompletionPercent: Math.min(98, Math.max(15, base.goalCompletionPercent + simDelta * 2)),
      salesGrowthRate: Math.min(95, Math.max(5, base.salesGrowthRate + simDelta)),
    };
  }, [quarter, liveSim, simDelta]);

  const handleCardAction = (card: 'feedback' | 'leads' | 'profit') => {
    if (card === 'feedback') setActiveTab('messages');
    if (card === 'leads') setActiveTab('analytics');
    if (card === 'profit') setActiveTab('reports');
  };

  return (
    <div className="dashboard-stage">
      <div className="dashboard-shell">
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
            }}
            title="Reset to Q1 Sales Report"
          >
            <BrandLogo />
          </button>

          <div className="title-wrap">
            <h1 className="report-title">{activeData.title}</h1>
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

                <div className="popover-label">Workspace Mode</div>
                <div style={{ display: 'grid', gap: 8 }}>
                  <button
                    type="button"
                    className="popover-action"
                    onClick={() => setLiveSim((prev) => !prev)}
                  >
                    <span>Live Stream Simulation</span>
                    <span className={`live-dot ${liveSim ? 'on' : ''}`} />
                  </button>
                  <button
                    type="button"
                    className="popover-action"
                    onClick={() => {
                      setQuarter('Q1');
                      setLiveSim(false);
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
            <KpiCards data={activeData} onCardAction={handleCardAction} />
            <SalesSplineChart points={activeData.points} quarterLabel={activeData.key} />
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
          Live Interactive UI Concept • Period: <strong>{activeData.subtitle}</strong>
          {liveSim ? ' (Live Stream Active)' : ''}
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
