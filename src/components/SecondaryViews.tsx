import React, { useState } from 'react';
import { Download, ExternalLink, RotateCcw, Sparkles, Star } from 'lucide-react';
import {
  CHANNEL_METRICS,
  FEEDBACK_ITEMS,
  NavTab,
  QuarterData,
} from '../data/dashboardData';

interface SecondaryViewsProps {
  tab: Exclude<NavTab, 'dashboard'>;
  data: QuarterData;
  onBackToDashboard: () => void;
}

export const SecondaryViews: React.FC<SecondaryViewsProps> = ({
  tab,
  data,
  onBackToDashboard,
}) => {
  const [search, setSearch] = useState('');

  const exportCsv = () => {
    const header = 'Checkpoint,Date,Sales Index,Revenue (USD),Deals Closed,Leads Added\n';
    const rows = data.points
      .map(
        (p) =>
          `${p.id},"${p.fullDate}",${p.value},${p.revenue},${p.dealsClosed},${p.leadsAdded}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.key.toLowerCase()}-sales-report-psdigilabs.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (tab === 'messages') {
    return (
      <div className="subview-panel">
        <div className="subview-header">
          <div>
            <h2 className="subview-title">Customer Feedback &amp; Sentiment</h2>
            <p className="subview-desc">
              {data.key} Feedback Score: <strong>{data.customerFeedback}/100</strong> •{' '}
              {data.conversionRate}% post-demo conversion rate
            </p>
          </div>
          <button className="secondary-btn" onClick={onBackToDashboard}>
            <RotateCcw size={14} /> Back to Overview
          </button>
        </div>

        <div className="feedback-list">
          {FEEDBACK_ITEMS.map((item) => (
            <div key={item.id} className="feedback-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <div>
                  <strong style={{ fontSize: 15 }}>{item.customer}</strong>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{item.company}</div>
                </div>
                <span className={`sentiment-pill ${item.sentiment}`}>{item.sentiment}</span>
              </div>
              <p style={{ margin: '8px 0 12px', fontSize: 13.5, lineHeight: 1.5, color: '#374151' }}>
                &ldquo;{item.comment}&rdquo;
              </p>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12,
                  color: '#6b7280',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#8b2df5' }}>
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} size={13} fill="#8b2df5" />
                  ))}
                </span>
                <span>{item.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'reports') {
    const filtered = data.points.filter(
      (p) =>
        p.fullDate.toLowerCase().includes(search.toLowerCase()) ||
        String(p.value).includes(search)
    );

    return (
      <div className="subview-panel">
        <div className="subview-header">
          <div>
            <h2 className="subview-title">{data.title} — Checkpoint Ledger</h2>
            <p className="subview-desc">
              {data.subtitle} • 30 tracked sales checkpoints with downloadable CSV
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input
              type="search"
              placeholder="Filter by date or index..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid #d1d5db',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <button className="primary-btn" onClick={exportCsv}>
              <Download size={14} /> Export CSV
            </button>
            <button className="secondary-btn" onClick={onBackToDashboard}>
              Overview
            </button>
          </div>
        </div>

        <div className="data-table-wrap" style={{ maxHeight: 420 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Date</th>
                <th>Sales Index</th>
                <th>Revenue</th>
                <th>Deals Closed</th>
                <th>New Leads</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.fullDate}</td>
                  <td>
                    <strong style={{ color: '#8b2df5' }}>{p.value}</strong> / 100
                  </td>
                  <td>${p.revenue.toLocaleString()}</td>
                  <td>{p.dealsClosed}</td>
                  <td>{p.leadsAdded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (tab === 'analytics') {
    return (
      <div className="subview-panel">
        <div className="subview-header">
          <div>
            <h2 className="subview-title">Acquisition &amp; Channel Analytics</h2>
            <p className="subview-desc">
              Attribution breakdown driving {data.key} Profit Margin ({data.profitMargin}%) &amp;{' '}
              {data.salesGrowthRate}% growth
            </p>
          </div>
          <button className="secondary-btn" onClick={onBackToDashboard}>
            <RotateCcw size={14} /> Back to Overview
          </button>
        </div>

        <div className="channel-grid">
          {CHANNEL_METRICS.map((ch) => (
            <div key={ch.channel} className="channel-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: 10,
                }}
              >
                <strong style={{ fontSize: 15 }}>{ch.channel}</strong>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#8b2df5' }}>
                  {ch.share}% share
                </span>
              </div>
              <div className="progress-track" style={{ height: 9, marginBottom: 12 }}>
                <div className="progress-fill" style={{ width: `${ch.share}%` }} />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  color: '#4b5563',
                }}
              >
                <span>Leads: <strong>{ch.leads}</strong></span>
                <span>Conv: <strong>{ch.conversion}</strong></span>
                <span>Rev: <strong>{ch.revenue}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="subview-panel">
      <div className="subview-header">
        <div>
          <h2 className="subview-title">About This Interactive Figma Showcase</h2>
          <p className="subview-desc">
            Designed in Figma &amp; engineered as a live public web app for PS DigiLabs
          </p>
        </div>
        <button className="secondary-btn" onClick={onBackToDashboard}>
          <RotateCcw size={14} /> Back to Overview
        </button>
      </div>

      <div
        style={{
          border: '1px solid #e5e7eb',
          borderRadius: 16,
          padding: 24,
          background: 'linear-gradient(135deg, #faf5ff 0%, #ffffff 65%)',
          display: 'grid',
          gap: 14,
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#8b2df5', fontWeight: 700, fontSize: 14 }}>
          <Sparkles size={16} /> Selected Work Interactive Demo
        </div>
        <h3 style={{ margin: 0, fontSize: 20 }}>Q1 Sales Report Dashboard</h3>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: '#374151' }}>
          This live build translates the original Figma mockup into a responsive React + TypeScript
          interface with custom SVG visualizations, interactive tooltips, quarter switching (use the
          top-right menu icon), CSV report export, and zero-backend static hosting compatibility for
          Cloudflare Pages.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
          <a
            href="https://www.psdigilabs.in"
            target="_blank"
            rel="noreferrer"
            className="primary-btn"
            style={{ textDecoration: 'none' }}
          >
            Visit psdigilabs.in <ExternalLink size={14} />
          </a>
          <button className="secondary-btn" onClick={onBackToDashboard}>
            Explore Live Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
