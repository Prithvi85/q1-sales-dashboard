import React from 'react';

export const BrandLogo: React.FC = () => (
  <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="brandGreen" x1="8" y1="6" x2="28" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7ED957" />
        <stop offset="100%" stopColor="#2EB872" />
      </linearGradient>
      <linearGradient id="brandBlue" x1="10" y1="20" x2="36" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4F8DF5" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    <path
      d="M19.5 6L9.5 33H15.2L20 18.5L24.8 33H30.5L20.5 6H19.5Z"
      fill="url(#brandGreen)"
    />
    <path
      d="M7 28.5C13.5 23.5 23.5 23 33.5 29.5C27.5 28 17 28.2 9.5 33.2L7 28.5Z"
      fill="url(#brandBlue)"
    />
  </svg>
);

export const MailIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Zm2.1-.5L12 11.4 18.9 6H5.1Z" />
  </svg>
);

export const ReportsIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M5 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5a1.5 1.5 0 0 0-1.5-1.5H16V6a2 2 0 0 0-2-2H5Zm2 4h5v4H7V8Zm0 6h7v1.8H7V14Zm10-5h.5v9a.5.5 0 0 1-.5.5V9Z" />
  </svg>
);

export const ArcsAnalyticsIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M3 16a9 9 0 0 1 18 0" />
    <path d="M6.5 16a5.5 5.5 0 0 1 11 0" />
    <path d="M10 16a2 2 0 0 1 4 0" />
  </svg>
);

export const GridDashboardIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="3" y="3" width="8" height="8" rx="1.8" />
    <rect x="13" y="3" width="8" height="8" rx="1.8" />
    <rect x="3" y="13" width="8" height="8" rx="1.8" />
    <rect x="13" y="13" width="8" height="8" rx="1.8" />
  </svg>
);

export const HelpPinIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-6.5-5.1-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.9 12 21 12 21Z" />
    <path d="M9.8 9.3a2.2 2.2 0 1 1 3.6 1.7c-.8.6-1.4 1.1-1.4 2" />
    <circle cx="12" cy="15.8" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

export const StaggeredMenuIcon: React.FC = () => (
  <svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="#111827" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <line x1="2" y1="3" x2="18" y2="3" />
    <line x1="4" y1="8" x2="18" y2="8" />
    <line x1="9" y1="13" x2="18" y2="13" />
  </svg>
);

export const FeedbackBubbleIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="#0B0B0F" aria-hidden="true">
    <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
    <circle cx="8" cy="11" r="1.4" fill="#FFFFFF" />
    <circle cx="12" cy="11" r="1.4" fill="#FFFFFF" />
    <circle cx="16" cy="11" r="1.4" fill="#FFFFFF" />
  </svg>
);

export const NineDotsGridIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="#0B0B0F" aria-hidden="true">
    {[4, 10, 16].map((y) =>
      [4, 10, 16].map((x) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" rx="0.6" />
      ))
    )}
  </svg>
);

export const ProfitTrendIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="13" width="3" height="7" rx="0.6" fill="#0B0B0F" />
    <rect x="8.5" y="10" width="3" height="10" rx="0.6" fill="#0B0B0F" />
    <rect x="14" y="12" width="3" height="8" rx="0.6" fill="#0B0B0F" />
    <rect x="19" y="8" width="2.5" height="12" rx="0.6" fill="#0B0B0F" />
    <path
      d="M3 10.5L9.5 5.5L14 9L21 3.5"
      stroke="#0B0B0F"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17.5 3.5H21V7"
      stroke="#0B0B0F"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
