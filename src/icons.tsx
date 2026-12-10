import React from 'react';

const S = ({ children, size = 22 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const HomeIcon = () => (
  <S><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></S>
);
export const CompassIcon = () => (
  <S><circle cx="12" cy="12" r="9" /><path d="m14.5 9.5-1.8 4.2-4.2 1.8 1.8-4.2z" /></S>
);
export const CalendarIcon = () => (
  <S><rect x="3.5" y="5" width="17" height="16" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></S>
);
export const MapIcon = () => (
  <S><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z" /><path d="M9 4v14M15 6v14" /></S>
);
export const PersonIcon = () => (
  <S><circle cx="12" cy="8" r="4" /><path d="M4.5 21c1.5-4 4.5-6 7.5-6s6 2 7.5 6" /></S>
);
export const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 12.5 5.5 5.5L20 6.5" /></svg>
);
export const CupIcon = () => (
  <S size={18}><path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" /><path d="M16 9h2a2.5 2.5 0 0 1 0 5h-2" /><path d="M8 3.5c-.8 1 .8 1.6 0 2.6M12 3.5c-.8 1 .8 1.6 0 2.6" /></S>
);
export const TacoIcon = () => (
  <S size={18}><path d="M3.5 15.5a8.5 8.5 0 0 1 17 0z" /><path d="M7 12c.6-.6 1.4-.6 2 0M12 10c.6-.6 1.4-.6 2 0M15 12.5c.6-.6 1.4-.6 2 0" /></S>
);
export const GlassIcon = () => (
  <S size={18}><path d="M6 4h12l-5 7v6" /><path d="M8 20h8M11 17v3" /><path d="m6 4 3 3.5h6L18 4" /></S>
);
export const LeafIcon = () => (
  <S size={18}><path d="M5 19C5 9 11 4 20 4c0 9-5 15-13 15" /><path d="M5 19c3-5 7-9 11-11" /></S>
);
export const HeartIcon = () => (
  <S size={18}><path d="M12 20s-7.5-4.6-9.3-9.4C1.5 7.5 3.6 4.5 6.8 4.5c2 0 3.7 1.1 5.2 3 1.5-1.9 3.2-3 5.2-3 3.2 0 5.3 3 4.1 6.1C19.5 15.4 12 20 12 20z" /></S>
);
export const ForkIcon = () => (
  <S size={18}><path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18" /><path d="M16.5 3c-1.5 2-2 4.5-2 7h2v11" /></S>
);

export function categoryIcon(cat: string) {
  switch (cat) {
    case 'matcha': return <LeafIcon />;
    case 'mexican': return <TacoIcon />;
    case 'coffee': return <CupIcon />;
    case 'cocktails': return <GlassIcon />;
    case 'datenight': return <HeartIcon />;
    default: return <ForkIcon />;
  }
}
