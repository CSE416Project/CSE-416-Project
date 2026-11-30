import NotificationsNavButton from '../../pages/notifications/NotificationsNavButton';

export type Tab = 'Home' | 'Budget' | 'Groups' | 'Notifications' | 'Profile';
const tabs: { label: Tab; glyph: string }[] = [
  { label: 'Home', glyph: '⌂' }, { label: 'Budget', glyph: '▥' },
  { label: 'Groups', glyph: '◎' }, { label: 'Notifications', glyph: '' }, { label: 'Profile', glyph: '●' },
];
export default function MainNavigation({ tab, onNavigate, userId, transactionReviewCount = 0 }: {
  tab: Tab; onNavigate: (tab: Tab) => void; userId: string; transactionReviewCount?: number;
}) {
  return <nav className="bottom-nav" aria-label="Main navigation">
    {tabs.map(({ label, glyph }) => label === 'Notifications' ? <NotificationsNavButton key={`${userId}-notifications`} selected={tab === label} onClick={() => onNavigate(label)} /> : <button key={label} type="button" data-tour-tab={label} className={tab === label ? 'tab active' : 'tab'} aria-current={tab === label ? 'page' : undefined} onClick={() => onNavigate(label)}><span className="tab-glyph" aria-hidden="true">{glyph}{label === 'Budget' && transactionReviewCount > 0 && <b className="tab-review-badge">{transactionReviewCount > 9 ? '9+' : transactionReviewCount}</b>}</span><span>{label}</span></button>)}
  </nav>;
}
