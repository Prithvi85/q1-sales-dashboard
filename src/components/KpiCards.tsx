import React from 'react';
import { QuarterData } from '../data/dashboardData';
import { FeedbackBubbleIcon, NineDotsGridIcon, ProfitTrendIcon } from './Icons';

interface KpiCardsProps {
  data: QuarterData;
  onCardAction?: (card: 'feedback' | 'leads' | 'profit') => void;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ data, onCardAction }) => {
  const size = 128;
  const strokeWidth = 8.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedGoal = Math.max(0, Math.min(100, data.goalCompletionPercent));
  const strokeDashoffset = circumference * (1 - clampedGoal / 100);

  const angleRad = ((-90 + (clampedGoal / 100) * 360) * Math.PI) / 180;
  const badgeX = size / 2 + radius * Math.cos(angleRad);
  const badgeY = size / 2 + radius * Math.sin(angleRad);

  return (
    <section className="kpi-grid" aria-label="Key Performance Indicators">
      {/* Card 1: Customer Feedback */}
      <article
        className="kpi-card"
        onClick={() => onCardAction?.('feedback')}
        style={{ cursor: onCardAction ? 'pointer' : 'default' }}
        title="Click to inspect customer feedback"
      >
        <div>
          <div className="kpi-header">
            <span className="kpi-label">CUSTOMER FEEDBACK</span>
            <FeedbackBubbleIcon />
          </div>
          <div className="kpi-value">{data.customerFeedback}</div>
          <div className="kpi-divider" />
        </div>

        <div>
          <div className="progress-wrapper">
            <div
              className="progress-callout"
              style={{ left: `${Math.min(92, Math.max(8, data.conversionRate))}%` }}
            >
              {data.conversionRate}%
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${data.conversionRate}%` }}
              />
            </div>
          </div>
          <div className="kpi-footer-label">Conversion Rate</div>
        </div>
      </article>

      {/* Card 2: New Leads */}
      <article
        className="kpi-card"
        onClick={() => onCardAction?.('leads')}
        style={{ cursor: onCardAction ? 'pointer' : 'default' }}
        title="Click to inspect lead breakdown"
      >
        <div className="kpi-header">
          <span className="kpi-label">NEW LEADS</span>
          <NineDotsGridIcon />
        </div>

        <div className="leads-body">
          <div className="leads-stats">
            <div className="kpi-value" style={{ marginBottom: 10 }}>
              {data.newLeads}
            </div>
            <div className="leads-sublist">
              <div className="leads-subrow">
                <strong>{data.dailyGoalPercent}%</strong>
                <span>Daily Goal</span>
              </div>
              <div className="leads-subrow">
                <strong>{data.weeklyLeads}</strong>
                <span>This week</span>
              </div>
            </div>
          </div>

          <div className="donut-box" aria-label={`Goal completion ${clampedGoal}%`}>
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
                style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            </svg>
            <span className="donut-center-text">Goal</span>
            <span
              className="donut-badge"
              style={{ left: `${badgeX}px`, top: `${badgeY}px` }}
            >
              {clampedGoal}%
            </span>
          </div>
        </div>
      </article>

      {/* Card 3: Profit Margin */}
      <article
        className="kpi-card"
        onClick={() => onCardAction?.('profit')}
        style={{ cursor: onCardAction ? 'pointer' : 'default' }}
        title="Click to view revenue & margin report"
      >
        <div>
          <div className="kpi-header">
            <span className="kpi-label">PROFIT MARGIN</span>
            <ProfitTrendIcon />
          </div>
          <div className="kpi-value">{data.profitMargin}%</div>
          <div className="kpi-divider" />
        </div>

        <div>
          <div className="progress-wrapper">
            <div
              className="progress-callout"
              style={{ left: `${Math.min(92, Math.max(10, data.salesGrowthRate))}%` }}
            >
              {data.salesGrowthRate}%
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${data.salesGrowthRate}%` }}
              />
            </div>
          </div>
          <div className="kpi-footer-label">Sales Growth Rate</div>
        </div>
      </article>
    </section>
  );
};
