export type QuarterKey = 'Q1' | 'Q2' | 'Q3' | 'Q4';
export type PeriodKey = QuarterKey | 'ALL';

export const LOOP_SEQUENCE: PeriodKey[] = ['Q1', 'Q2', 'Q3', 'Q4', 'ALL'];

export type NavTab = 'dashboard' | 'messages' | 'reports' | 'analytics' | 'help';

export interface SalesPoint {
  id: number;
  label: string;
  fullDate: string;
  quarterTag?: QuarterKey;
  value: number;
  revenue: number;
  dealsClosed: number;
  leadsAdded: number;
}

export interface QuarterData {
  key: PeriodKey;
  title: string;
  subtitle: string;
  customerFeedback: number;
  conversionRate: number;
  newLeads: number;
  dailyGoalPercent: number;
  weeklyLeads: number;
  goalCompletionPercent: number;
  profitMargin: number;
  salesGrowthRate: number;
  points: SalesPoint[];
}

export interface FeedbackItem {
  id: string;
  customer: string;
  company: string;
  rating: number;
  sentiment: 'Positive' | 'Neutral' | 'Needs Follow-up';
  comment: string;
  date: string;
}

export interface ChannelMetric {
  channel: string;
  leads: number;
  conversion: string;
  revenue: string;
  share: number;
}

export const Q1_DEFAULT_VALUES = [
  38, 40, 8, 41, 94, 2, 74, 8, 57, 80, 36, 66, 56, 48, 62, 87, 21, 48, 43, 10,
  31, 36, 95, 44, 76, 6, 35, 18, 43, 72,
];

const Q2_VALUES = [
  44, 52, 61, 49, 78, 65, 82, 58, 70, 88, 62, 73, 79, 55, 68, 91, 64, 72, 84, 59,
  67, 74, 89, 77, 85, 69, 75, 81, 86, 93,
];

const Q3_VALUES = [
  30, 45, 51, 39, 64, 72, 55, 48, 61, 69, 78, 52, 63, 71, 84, 66, 59, 74, 81, 47,
  56, 68, 75, 88, 79, 62, 70, 77, 83, 89,
];

const Q4_VALUES = [
  55, 62, 48, 71, 86, 74, 92, 68, 79, 85, 90, 64, 77, 83, 96, 81, 72, 88, 94, 69,
  75, 84, 98, 87, 91, 76, 82, 89, 95, 99,
];

export function computePointMetrics(point: SalesPoint, newValue: number): SalesPoint {
  const clamped = Math.max(0, Math.min(100, Math.round(newValue)));
  return {
    ...point,
    value: clamped,
    revenue: Math.round(clamped * 420 + 1850),
    dealsClosed: Math.max(1, Math.round(clamped / 11)),
    leadsAdded: Math.max(2, Math.round(clamped / 4.2)),
  };
}

function buildQuarterPoints(
  values: number[],
  months: [string, string, string],
  year: string,
  quarterTag: QuarterKey
): SalesPoint[] {
  return values.map((value, idx) => {
    const monthIndex = Math.floor(idx / 10);
    const day = (idx % 10) * 3 + 2;
    const monthNum =
      months[0] === 'Jan'
        ? monthIndex + 1
        : months[0] === 'Apr'
          ? monthIndex + 4
          : months[0] === 'Jul'
            ? monthIndex + 7
            : monthIndex + 10;
    const paddedDay = String(day).padStart(2, '0');
    const base: SalesPoint = {
      id: idx + 1,
      label: `${monthNum}/${paddedDay}`,
      fullDate: `${months[monthIndex]} ${day}, ${year}`,
      quarterTag,
      value,
      revenue: 0,
      dealsClosed: 0,
      leadsAdded: 0,
    };
    return computePointMetrics(base, value);
  });
}

export function createDefaultQuarters(): Record<QuarterKey, QuarterData> {
  return {
    Q1: {
      key: 'Q1',
      title: 'Q1 SALES REPORT',
      subtitle: 'Jan – Mar 2026',
      customerFeedback: 85,
      conversionRate: 75,
      newLeads: 21,
      dailyGoalPercent: 60,
      weeklyLeads: 72,
      goalCompletionPercent: 62,
      profitMargin: 40,
      salesGrowthRate: 15,
      points: buildQuarterPoints(Q1_DEFAULT_VALUES, ['Jan', 'Feb', 'Mar'], '2026', 'Q1'),
    },
    Q2: {
      key: 'Q2',
      title: 'Q2 SALES REPORT',
      subtitle: 'Apr – Jun 2026',
      customerFeedback: 91,
      conversionRate: 82,
      newLeads: 34,
      dailyGoalPercent: 78,
      weeklyLeads: 96,
      goalCompletionPercent: 79,
      profitMargin: 46,
      salesGrowthRate: 24,
      points: buildQuarterPoints(Q2_VALUES, ['Apr', 'May', 'Jun'], '2026', 'Q2'),
    },
    Q3: {
      key: 'Q3',
      title: 'Q3 SALES REPORT',
      subtitle: 'Jul – Sep 2026',
      customerFeedback: 88,
      conversionRate: 79,
      newLeads: 29,
      dailyGoalPercent: 72,
      weeklyLeads: 84,
      goalCompletionPercent: 71,
      profitMargin: 43,
      salesGrowthRate: 19,
      points: buildQuarterPoints(Q3_VALUES, ['Jul', 'Aug', 'Sep'], '2026', 'Q3'),
    },
    Q4: {
      key: 'Q4',
      title: 'Q4 SALES REPORT',
      subtitle: 'Oct – Dec 2026',
      customerFeedback: 94,
      conversionRate: 88,
      newLeads: 42,
      dailyGoalPercent: 86,
      weeklyLeads: 118,
      goalCompletionPercent: 91,
      profitMargin: 52,
      salesGrowthRate: 31,
      points: buildQuarterPoints(Q4_VALUES, ['Oct', 'Nov', 'Dec'], '2026', 'Q4'),
    },
  };
}

export const DEFAULT_CONSOLIDATED_TITLE = 'ALL QUARTERS SALES REPORT';

export function buildConsolidatedData(
  quarters: Record<QuarterKey, QuarterData>,
  customTitle?: string
): QuarterData {
  const list = [quarters.Q1, quarters.Q2, quarters.Q3, quarters.Q4];
  const avg = (getter: (q: QuarterData) => number) =>
    Math.round(list.reduce((acc, q) => acc + getter(q), 0) / list.length);
  const sum = (getter: (q: QuarterData) => number) =>
    list.reduce((acc, q) => acc + getter(q), 0);

  // Sample 7 checkpoints per quarter (28 points across Q1-Q4) so all 4 quarters fit cleanly on one axis
  const sampleIndices = [0, 4, 9, 14, 19, 24, 29];
  const points: SalesPoint[] = [];
  let runningId = 1;

  list.forEach((q) => {
    sampleIndices.forEach((ptIdx, posInQuarter) => {
      const src = q.points[ptIdx] ?? q.points[q.points.length - 1];
      if (!src) return;
      points.push({
        ...src,
        id: runningId++,
        quarterTag: q.key as QuarterKey,
        label: posInQuarter === 0 ? `${q.key}` : src.label,
        fullDate: `${q.key} · ${src.fullDate}`,
      });
    });
  });

  return {
    key: 'ALL',
    title: customTitle || DEFAULT_CONSOLIDATED_TITLE,
    subtitle: 'Consolidated FY 2026 (Q1 – Q4)',
    customerFeedback: avg((q) => q.customerFeedback),
    conversionRate: avg((q) => q.conversionRate),
    newLeads: sum((q) => q.newLeads),
    dailyGoalPercent: avg((q) => q.dailyGoalPercent),
    weeklyLeads: sum((q) => q.weeklyLeads),
    goalCompletionPercent: avg((q) => q.goalCompletionPercent),
    profitMargin: avg((q) => q.profitMargin),
    salesGrowthRate: avg((q) => q.salesGrowthRate),
    points,
  };
}

export const QUARTERS = createDefaultQuarters();

export function generatePresetSeries(preset: 'figma' | 'growth' | 'wave' | 'random'): number[] {
  if (preset === 'figma') return [...Q1_DEFAULT_VALUES];
  if (preset === 'growth') {
    return Array.from({ length: 30 }, (_, i) =>
      Math.min(98, Math.round(18 + i * 2.5 + Math.sin(i * 0.8) * 10))
    );
  }
  if (preset === 'wave') {
    return Array.from({ length: 30 }, (_, i) =>
      Math.round(50 + Math.sin(i * 0.55) * 34 + Math.cos(i * 0.25) * 10)
    );
  }
  return Array.from({ length: 30 }, () => Math.floor(10 + Math.random() * 85));
}

export const FEEDBACK_ITEMS: FeedbackItem[] = [
  {
    id: 'FB-104',
    customer: 'Ananya Sharma',
    company: 'Veridian Retail',
    rating: 5,
    sentiment: 'Positive',
    comment: 'Onboarding took under 48 hours and our regional sales team immediately saw pipeline clarity.',
    date: 'Mar 28, 2026',
  },
  {
    id: 'FB-103',
    customer: 'Marcus Vance',
    company: 'Northstar Logistics',
    rating: 5,
    sentiment: 'Positive',
    comment: 'Automated lead routing boosted our response SLA from 4 hours to 18 minutes.',
    date: 'Mar 24, 2026',
  },
  {
    id: 'FB-102',
    customer: 'Priya Nair',
    company: 'Kinetix Health',
    rating: 4,
    sentiment: 'Positive',
    comment: 'Great Q1 conversion tracking; would love custom webhook alerts in the next sprint.',
    date: 'Mar 19, 2026',
  },
  {
    id: 'FB-101',
    customer: 'Daniel Brooks',
    company: 'Apex Manufacturing',
    rating: 3,
    sentiment: 'Neutral',
    comment: 'Reporting exports are fast, awaiting multi-currency support for APAC accounts.',
    date: 'Mar 11, 2026',
  },
];

export const CHANNEL_METRICS: ChannelMetric[] = [
  {
    channel: 'Organic Search & Portfolio Showcase',
    leads: 112,
    conversion: '34.2%',
    revenue: '$48,900',
    share: 42,
  },
  {
    channel: 'Direct & Referral Partners',
    leads: 84,
    conversion: '29.8%',
    revenue: '$36,400',
    share: 31,
  },
  {
    channel: 'LinkedIn Outbound Campaigns',
    leads: 51,
    conversion: '18.5%',
    revenue: '$22,150',
    share: 19,
  },
  {
    channel: 'Product Demo Requests',
    leads: 24,
    conversion: '45.0%',
    revenue: '$16,800',
    share: 8,
  },
];
