import React, { useEffect, useState } from 'react';
import { QuarterData } from '../data/dashboardData';
import { useCountUp } from '../hooks/useCountUp';
import { FeedbackBubbleIcon, NineDotsGridIcon, ProfitTrendIcon } from './Icons';

interface KpiCardsProps {
  data: QuarterData;
  editMode: boolean;
  replayKey: number;
  onUpdateField: (field: keyof Omit<QuarterData, 'key' | 'title' | 'subtitle' | 'points'>, value: number) => void;
  onCardAction?: (card: 'feedback' | 'leads' | 'profit') => void;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  data,
  editMode,
  replayKey,
  onUpdateField,
  onCardAction,
}) => {
  const [revealBars, setRevealBars] = useState(false);

  useEffect(() => {
    setRevealBars(false);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setRevealBars(true));
    });
    return () => cancelAnimationFrame(id);
  }, [replayKey, data.key]);

  const animFeedback = useCountUp(data.customerFeedback, 750, replayKey);
  const animConversion = useCountUp(data.conversionRate, 750, replayKey);
  const animNewLeads = useCountUp(data.newLeads, 750, replayKey);
  const animDailyGoal = useCountUp(data.dailyGoalPercent, 750, replayKey);
  const animWeeklyLeads = useCountUp(data.weeklyLeads, 750, replayKey);
  const animGoalPct = useCountUp(data.goalCompletionPercent, 850, replayKey);
  const animProfitMargin = useCountUp(data.profitMargin, 750, replayKey);
  const animSalesGrowth = useCountUp(data.salesGrowthRate, 750, replayKey);

  const size = 128;
  const strokeWidth = 8.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetGoal = revealBars ? Math.max(0, Math.min(100, data.goalCompletionPercent)) : 0;
  const strokeDashoffset = circumference * (1 - targetGoal / 100);

  const angleRad = ((-90 + (targetGoal / 100) * 360) * Math.PI) / 180;
  const badgeX = size / 2 + radius * Math.cos(angleRad);
  const badgeY = size / 2 + radius * Math.sin(angleRad);

  const convWidth = revealBars ? Math.max(0, Math.min(100, data.conversionRate)) : 0;
  const growthWidth = revealBars ? Math.max(0, Math.min(100, data.salesGrowthRate)) : 0;
  const isAll = data.key === 'ALL';

  return (
    <section className="kpi-grid" aria-label="Key Performance Indicators">
      {/* Card 1: Customer Feedback */}
      <article
        className={`kpi-card anim-card-1 ${editMode ? 'is-editing' : ''}`}
        onClick={() => {
          if (!editMode) onCardAction?.('feedback');
        }}
        style={{ cursor: editMode ? 'default' : onCardAction ? 'pointer' : 'default' }}
        title={editMode ? undefined : 'Click to inspect customer feedback'}
      >
        <div>
          <div className="kpi-header">
            <span className="kpi-label">CUSTOMER FEEDBACK</span>
            <FeedbackBubbleIcon />
          </div>
          <div className="kpi-value">{editMode ? data.customerFeedback : animFeedback}</div>
          <div className="kpi-divider" />
        </div>

        <div>
          <div className="progress-wrapper">
            <div
              className="progress-callout"
              style={{ left: `${Math.min(92, Math.max(8, convWidth))}%` }}
            >
              {editMode ? data.conversionRate : animConversion}%
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${convWidth}%` }} />
            </div>
          </div>
          <div className="kpi-footer-label">
            {isAll ? 'Avg Conversion Rate' : 'Conversion Rate'}
          </div>

          {editMode && (
            <div className="kpi-editor" onClick={(e) => e.stopPropagation()}>
              <label className="editor-row">
                <span>Score</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={data.customerFeedback}
                  onChange={(e) => onUpdateField('customerFeedback', Number(e.target.value))}
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={data.customerFeedback}
                  onChange={(e) =>
                    onUpdateField('customerFeedback', Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                  }
                />
              </label>
              <label className="editor-row">
                <span>Conv %</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={data.conversionRate}
                  onChange={(e) => onUpdateField('conversionRate', Number(e.target.value))}
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={data.conversionRate}
                  onChange={(e) =>
                    onUpdateField('conversionRate', Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                  }
                />
              </label>
            </div>
          )}
        </div>
      </article>

      {/* Card 2: New Leads */}
      <article
        className={`kpi-card anim-card-2 ${editMode ? 'is-editing' : ''}`}
        onClick={() => {
          if (!editMode) onCardAction?.('leads');
        }}
        style={{ cursor: editMode ? 'default' : onCardAction ? 'pointer' : 'default' }}
        title={editMode ? undefined : 'Click to inspect lead breakdown'}
      >
        <div className="kpi-header">
          <span className="kpi-label">{isAll ? 'TOTAL NEW LEADS' : 'NEW LEADS'}</span>
          <NineDotsGridIcon />
        </div>

        <div className="leads-body">
          <div className="leads-stats">
            <div className="kpi-value" style={{ marginBottom: 10 }}>
              {editMode ? data.newLeads : animNewLeads}
            </div>
            <div className="leads-sublist">
              <div className="leads-subrow">
                <strong>{editMode ? data.dailyGoalPercent : animDailyGoal}%</strong>
                <span>{isAll ? 'Avg Daily Goal' : 'Daily Goal'}</span>
              </div>
              <div className="leads-subrow">
                <strong>{editMode ? data.weeklyLeads : animWeeklyLeads}</strong>
                <span>{isAll ? 'All 4 Qtrs' : 'This week'}</span>
              </div>
            </div>
          </div>

          <div className="donut-box" aria-label={`Goal completion ${targetGoal}%`}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#cbccd0"
                strokeWidth={strokeWidth}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#8b2df5"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ transition: 'stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            </svg>
            <span className="donut-center-text">Goal</span>
            <span
              className="donut-badge"
              style={{ left: `${badgeX}px`, top: `${badgeY}px` }}
            >
              {editMode ? data.goalCompletionPercent : animGoalPct}%
            </span>
          </div>
        </div>

        {editMode && (
          <div className="kpi-editor" onClick={(e) => e.stopPropagation()}>
            <label className="editor-row">
              <span>Leads</span>
              <input
                type="range"
                min={0}
                max={isAll ? 500 : 200}
                value={data.newLeads}
                onChange={(e) => onUpdateField('newLeads', Number(e.target.value))}
              />
              <input
                type="number"
                min={0}
                max={999}
                value={data.newLeads}
                onChange={(e) =>
                  onUpdateField('newLeads', Math.max(0, Math.min(999, Number(e.target.value) || 0)))
                }
              />
            </label>
            <label className="editor-row">
              <span>Goal %</span>
              <input
                type="range"
                min={0}
                max={100}
                value={data.goalCompletionPercent}
                onChange={(e) => onUpdateField('goalCompletionPercent', Number(e.target.value))}
              />
              <input
                type="number"
                min={0}
                max={100}
                value={data.goalCompletionPercent}
                onChange={(e) =>
                  onUpdateField('goalCompletionPercent', Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
              />
            </label>
            <div className="editor-inline-pair">
              <label>
                Daily %
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={data.dailyGoalPercent}
                  onChange={(e) =>
                    onUpdateField('dailyGoalPercent', Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                  }
                />
              </label>
              <label>
                {isAll ? 'Total' : 'Weekly'}
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={data.weeklyLeads}
                  onChange={(e) =>
                    onUpdateField('weeklyLeads', Math.max(0, Math.min(999, Number(e.target.value) || 0)))
                  }
                />
              </label>
            </div>
          </div>
        )}
      </article>

      {/* Card 3: Profit Margin */}
      <article
        className={`kpi-card anim-card-3 ${editMode ? 'is-editing' : ''}`}
        onClick={() => {
          if (!editMode) onCardAction?.('profit');
        }}
        style={{ cursor: editMode ? 'default' : onCardAction ? 'pointer' : 'default' }}
        title={editMode ? undefined : 'Click to view revenue & margin report'}
      >
        <div>
          <div className="kpi-header">
            <span className="kpi-label">{isAll ? 'AVG PROFIT MARGIN' : 'PROFIT MARGIN'}</span>
            <ProfitTrendIcon />
          </div>
          <div className="kpi-value">{editMode ? data.profitMargin : animProfitMargin}%</div>
          <div className="kpi-divider" />
        </div>

        <div>
          <div className="progress-wrapper">
            <div
              className="progress-callout"
              style={{ left: `${Math.min(92, Math.max(10, growthWidth))}%` }}
            >
              {editMode ? data.salesGrowthRate : animSalesGrowth}%
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${growthWidth}%` }} />
            </div>
          </div>
          <div className="kpi-footer-label">
            {isAll ? 'Avg Sales Growth Rate' : 'Sales Growth Rate'}
          </div>

          {editMode && (
            <div className="kpi-editor" onClick={(e) => e.stopPropagation()}>
              <label className="editor-row">
                <span>Margin %</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={data.profitMargin}
                  onChange={(e) => onUpdateField('profitMargin', Number(e.target.value))}
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={data.profitMargin}
                  onChange={(e) =>
                    onUpdateField('profitMargin', Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                  }
                />
              </label>
              <label className="editor-row">
                <span>Growth %</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={data.salesGrowthRate}
                  onChange={(e) => onUpdateField('salesGrowthRate', Number(e.target.value))}
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={data.salesGrowthRate}
                  onChange={(e) =>
                    onUpdateField('salesGrowthRate', Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                  }
                />
              </label>
            </div>
          )}
        </div>
      </article>
    </section>
  );
};
