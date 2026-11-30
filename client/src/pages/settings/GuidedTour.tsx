import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import MainNavigation, { type Tab } from '../../components/common/MainNavigation';
import type { AppUser } from '../../api/types';
import HomeDashboard from '../dashboard/HomeDashboard';
import GroupsWorkspace, { type FriendFixture, type GroupFixture } from '../groups/GroupsWorkspace';
import ExpenseEntry from '../expenses/ExpenseEntry';
import SplitExpense from '../expenses/SplitExpense';
import SettlementReview from '../settlements/SettlementReview';
import SettlementInbox from '../settlements/SettlementInbox';
import { calculateSplit, type PreviewSplit } from '../expenses/split';
import CategoryBudgets from '../budgets/CategoryBudgets';
import TransactionReviewCenter, { ReviewEditor } from '../banking/TransactionReviewCenter';
import ConnectedAccounts from '../banking/ConnectedAccounts';
import ProfileSettings from './ProfileSettings';
import './tour.css';
import { tourAccounts, tourHome, tourSettlement, tourPayments, tourTransaction } from './tourFixtures';

const noop = () => {};
const group: GroupFixture = { id: 'tour-group', name: 'Weekend crew', description: 'A sample group for this tour', type: 'General', members: ['tour-alex', 'tour-sam'], color: 'gold', photo: null, startDate: '', endDate: '', balance: 0, privateBudget: null, plans: [], bills: [] };
const members = [{ id: 'you', name: 'You' }, { id: 'tour-alex', name: 'Alex' }, { id: 'tour-sam', name: 'Sam' }];
const items = [{ id: 1, name: 'Dinner', cents: 6000, unitCents: 6000, quantity: 1 }];
const today = new Date();
const sampleDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
const sample: PreviewSplit = { name: 'Dinner', payerId: 'tour-alex', date: sampleDate, mode: 'equal', items, feeCents: 0, totalCents: 6000, assignments: {}, shares: calculateSplit(items, 0, members, 'tour-alex', 'equal', {}).shares };
type Page = 'home' | 'groups' | 'friends' | 'select' | 'customize' | 'detail' | 'entry' | 'split' | 'settlement' | 'group-payments' | 'send-payment' | 'budget' | 'transactions' | 'transaction-detail' | 'profile' | 'banking';
type Step = { page: Page; tab: Tab; title: string; text: string; target: string; next: string; sample?: boolean; action?: boolean };
export const tourSteps: Step[] = [
  { page: 'home', tab: 'Home', title: 'Start with Home', text: 'Your daily overview brings spending, reminders, and recent activity together. We’ll show you around using sample numbers. Nothing you do in this tour changes your account.', target: '[data-tour-tab="Home"]', next: 'See my spending', sample: true },
  { page: 'home', tab: 'Home', title: 'Know what’s left to spend', text: 'This summary compares your spending with your monthly budget. Here, $240 is spent and $560 remains. The bar fills as you spend.', target: '.home-hero', next: 'See my to-dos', sample: true },
  { page: 'home', tab: 'Home', title: 'A little nudge, right on time', text: 'A payment to confirm? A purchase to review? Your to-dos keeps the little things in one place. Tap beside a task to take care of it.', target: '.home-todos', next: 'See spending trends', sample: true },
  { page: 'home', tab: 'Home', title: 'Understand your spending over time', text: 'Spending & income compares recent months. View history opens your full history. The category breakdown above shows where your money goes.', target: '.home-chart-card', next: 'Find the main navigation', sample: true },
  { page: 'home', tab: 'Home', title: 'Let’s split something together', text: 'The bottom bar is your way around Divvy. Groups is where you share expenses with friends. Tap the outlined tab, or use Open Groups below.', target: '[data-tour-tab="Groups"]', next: 'Open Groups', action: true, sample: true },
  { page: 'groups', tab: 'Groups', title: 'Find the people you split with', text: 'Open Find friends and search by name, username, email, or phone. Add the person you want to split with before creating a group.', target: '.group-actions button:first-child', next: 'Next: create a group', sample: true },
  { page: 'groups', tab: 'Groups', title: 'Create a group', text: 'New group starts the setup flow. You’ll choose friends first, then name the group and choose its purpose.', target: '.group-actions button:last-child', next: 'Open New group', action: true, sample: true },
  { page: 'customize', tab: 'Groups', title: 'Set up your group', text: 'First select at least one friend. Then name your group, choose General, Trip, or Recurring, and check the members. Create group saves your choices.', target: '#create-group', next: 'Open sample group', sample: true },
  { page: 'detail', tab: 'Groups', title: 'Add an expense inside a group', text: 'Open a group from the Groups list. Add expense is inside that group, so the people you selected are already available for splitting.', target: '.group-split-actions button', next: 'Open Add expense', action: true, sample: true },
  { page: 'entry', tab: 'Groups', title: 'Scan a receipt or enter items', text: 'Take photo and Upload receipt are optional shortcuts. Review the scan before applying it, or enter the items yourself. Next we’ll review a sample $60 dinner.', target: '.expense-receipt', next: 'Show split review', sample: true },
  { page: 'split', tab: 'Groups', title: 'Review everyone’s share', text: 'On Split expense, choose Equal split or Split by item. This $60 dinner gives each person a $20 share. Check the amounts before confirming.', target: '.split-modes', next: 'Settle the group', sample: true },
  { page: 'detail', tab: 'Groups', title: 'Settle your group’s current expenses', text: 'Back in your group, use Split current expenses to gather unpaid expenses into a settlement. Everyone keeps their original shares.', target: '.group-split-actions button:last-child', next: 'Review current expenses', action: true, sample: true },
  { page: 'settlement', tab: 'Groups', title: 'Review, then start the split', text: 'Check the included expenses and outstanding repayments. Start split creates group payment tasks; it does not send money or mark anything paid.', target: '.settlement-review-actions .group-primary', next: 'Start sample split', action: true, sample: true },
  { page: 'group-payments', tab: 'Groups', title: 'Open your group payment', text: 'Your payments shows what you owe for the group’s split. Open the card to choose a payment method and record money sent.', target: '.settlement-card', next: 'Show payment controls', action: true, sample: true },
  { page: 'send-payment', tab: 'Groups', title: 'Mark money sent', text: 'Pay Alex outside Divvy, choose the method here, then mark the payment sent. Alex must confirm receipt before it is settled. This tour does not record a payment.', target: '.send-member', next: 'Find the Budget tab', sample: true },
  { page: 'groups', tab: 'Groups', title: 'Your spending lives in Budget', text: 'Back on the Groups screen, use Budget in the bottom bar to see your personal spending and category limits. Tap the highlighted Budget tab to continue.', target: '[data-tour-tab="Budget"]', next: 'Open Budget', action: true, sample: true },
  { page: 'budget', tab: 'Budget', title: 'Set monthly category limits', text: 'Budget shows your own spending. Under Category plan, Edit limits sets this month’s amounts. Your share of a group expense contributes to your personal budget.', target: '.cb-section-row', next: 'See category budgets' },
  { page: 'budget', tab: 'Budget', title: 'Read your category budgets', text: 'Each category shows spending and its limit. The colored bar fills as you use the limit; red means you’re over it. Below, percentages show the category’s share of spending and limit used. Without a limit, the bar shows its share of monthly spending.', target: '.cb-category-summary', next: 'Find transaction review' },
  { page: 'budget', tab: 'Budget', title: 'Review imported transactions', text: 'Recent transactions is above Category plan. View all transactions opens the review screen, including anything needing a category.', target: '.cb-review-all', next: 'Open transactions', action: true },
  { page: 'transactions', tab: 'Budget', title: 'Find purchases needing a category', text: 'Use All, Needs category, and Excluded to review purchases. Needs category covers all months. Open a purchase to change its category or exclusion.', target: '.review-tabs', next: 'Open a sample transaction' },
  { page: 'transaction-detail', tab: 'Budget', title: 'Review a purchase', text: 'Opening a transaction shows its merchant and amount. Choose a category to organize your spending, or switch on Exclude from budget to leave it out. Save changes applies your review. This example won’t save anything.', target: '.transaction-review-dialog', next: 'Open Profile', sample: true },
  { page: 'profile', tab: 'Profile', title: 'Manage your account here', text: 'Profile opens Settings. Bank connections manages linked banks. Help is here too, whenever you want to replay this tour.', target: '[data-tour="bank-connections"]', next: 'Open Bank connections', action: true },
  { page: 'banking', tab: 'Profile', title: 'Connect a bank when you’re ready', text: 'Connect another account opens the bank connection flow. It’s optional for manual group expenses. You’ve reached the end—return to Help or explore the app.', target: '.bank-connect-button', next: 'Finish tour', sample: true },
];

export default function GuidedTour({ user, onClose }: { user: AppUser; onClose: () => void }) {
  const spotlightId = useId();
  const [index, setIndex] = useState(0);
  const step = tourSteps[index]!;
  const stage = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; height: number; borderRadius: number } | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const friends: FriendFixture[] = members.slice(1).map(member => ({ ...user, ...member, username: member.name.toLowerCase(), email: `${member.id}@example.invalid`, photoUrl: null, isFriend: true, handle: `@${member.name.toLowerCase()}`, color: 'gold' }));
  const next = () => index === tourSteps.length - 1 ? onClose() : setIndex(value => value + 1);
  useEffect(() => { title.current?.focus(); }, [index]);
  useLayoutEffect(() => {
    const root = content.current;
    const box = stage.current;
    if (!root || !box) return;
    setRect(null); setUnavailable(false);
    let scrolled: Element | null = null;
    let highlighted: HTMLElement | null = null;
    let frame = 0;
    const measure = () => {
      const target = root.querySelector<HTMLElement>(step.target);
      if (!target) { setRect(null); return; }
      setUnavailable(false);
      if (highlighted !== target) {
        highlighted?.removeAttribute('data-tour-focus');
        target.dataset.tourFocus = step.action ? 'tap' : 'look';
        highlighted = target;
      }
      if (scrolled !== target) { target.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); scrolled = target; }
      const bounds = target.getBoundingClientRect();
      const parent = box.getBoundingClientRect();
      // A target can extend beyond an inner scroller (for example the expense body).
      // Clip the ring to what the user can actually see, excluding fixed footers.
      let clipTop = parent.top + 4;
      let clipLeft = parent.left + 4;
      let clipRight = parent.right - 4;
      let clipBottom = parent.bottom - 4;
      for (let ancestor = target.parentElement; ancestor && ancestor !== box; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        const area = ancestor.getBoundingClientRect();
        if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) { clipTop = Math.max(clipTop, area.top); clipBottom = Math.min(clipBottom, area.bottom); }
        if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) { clipLeft = Math.max(clipLeft, area.left); clipRight = Math.min(clipRight, area.right); }
      }
      const top = Math.max(clipTop, bounds.top) - parent.top;
      const left = Math.max(clipLeft, bounds.left) - parent.left;
      const right = Math.min(clipRight, bounds.right) - parent.left;
      const bottom = Math.min(clipBottom, bounds.bottom) - parent.top;
      setRect(right > left && bottom > top ? { top, left, width: right - left, height: bottom - top, borderRadius: parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0 } : null);
    };
    const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    const mutation = new MutationObserver(() => { scrolled = null; update(); });
    mutation.observe(root, { childList: true, subtree: true });
    const reposition = () => { scrolled = null; update(); };
    const resize = new ResizeObserver(reposition);
    resize.observe(box); resize.observe(root);
    root.querySelectorAll('main, .expense-body').forEach(element => resize.observe(element));
    box.addEventListener('scroll', update, true); window.addEventListener('resize', reposition);
    const timeout = window.setTimeout(() => { if (!root.querySelector(step.target)) setUnavailable(true); }, 6000);
    measure();
    return () => { highlighted?.removeAttribute('data-tour-focus'); mutation.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); clearTimeout(timeout); box.removeEventListener('scroll', update, true); window.removeEventListener('resize', reposition); };
  }, [index, step.target, step.action]);

  const groupPage = ['groups', 'friends', 'select', 'customize', 'detail'].includes(step.page);
  const rootPage = ['home', 'groups', 'budget', 'profile'].includes(step.page);
  return <section className={`guided-tour tour-page-${step.page}`} aria-label="Guided app tour" onKeyDown={event => {
    if (event.key === 'Escape') { event.stopPropagation(); onClose(); }
  }}>
    <div className="tour-label"><span>✦ Your Divvy field guide</span><span>{step.sample ? 'Sample data · nothing is saved' : 'Your account · view only'}</span></div>
    <div className="tour-stage" ref={stage}>
      <div ref={content} className="tour-screen" inert>
        <div className="profile-content" key={step.page}>
          {step.page === 'home' && <HomeDashboard userName={user.name} preview={tourHome} onNavigate={noop} />}
          {groupPage && <GroupsWorkspace key={step.page} currentUser={user} initialGroupsData={[group]} initialPreviewSplits={{ [group.id]: [sample] }} initialFriendsData={friends} previewStart={step.page === 'groups' ? 'list' : step.page as 'friends' | 'select' | 'customize' | 'detail'} onRootChange={noop} />}
          {step.page === 'entry' && <ExpenseEntry groupName={group.name} members={members} onBack={noop} onConfirm={noop} />}
          {step.page === 'split' && <SplitExpense {...sample} members={members} onModeChange={noop} onAssignmentsChange={noop} onBack={noop} onConfirm={noop} />}
          {step.page === 'settlement' && <SettlementReview groupId={String(group.id)} groupName={group.name} preview={tourSettlement} onBack={noop} onDone={noop} />}
          {(step.page === 'group-payments' || step.page === 'send-payment') && <main className="tour-payment-screen"><h1>{group.name}</h1><SettlementInbox groupId={String(group.id)} preview={tourPayments} previewSend={step.page === 'send-payment'} /></main>}
          {step.page === 'budget' && <CategoryBudgets onOpenSimulator={noop} onOpenTransactions={noop} />}
          {step.page === 'transactions' && <TransactionReviewCenter onBack={noop} />}
          {step.page === 'transaction-detail' && <div className="tour-transaction-preview"><ReviewEditor transaction={tourTransaction} preview onCancel={noop} onSaved={noop} /></div>}
          {step.page === 'profile' && <ProfileSettings user={user} onUserChange={noop} onLogout={noop} onRootChange={noop} />}
          {step.page === 'banking' && <ConnectedAccounts previewAccounts={tourAccounts} onBack={noop} />}
        </div>
        {rootPage && <MainNavigation tab={step.tab} onNavigate={noop} userId={user.id} />}
      </div>
      {rect && <svg className="tour-dimmer" aria-hidden="true" width="100%" height="100%">
        <defs><mask id={spotlightId} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" style={{ maskType: 'luminance' }}>
          <rect width="100%" height="100%" fill="white" />
          <rect x={rect.left} y={rect.top} width={rect.width} height={rect.height} rx={rect.borderRadius} fill="black" />
        </mask></defs>
        <rect width="100%" height="100%" fill="#202622" fillOpacity="0.11" mask={`url(#${spotlightId})`} />
      </svg>}
      {rect && <div className={`tour-highlight ${step.action ? 'tour-highlight-tap' : 'tour-highlight-look'}`} style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height, borderRadius: rect.borderRadius }}>{step.action && <button type="button" className="tour-hotspot" aria-label={step.next} onClick={next} />}</div>}
    </div>
    <section className="tour-coach" aria-labelledby="tour-title" aria-describedby="tour-description">
      <div className="tour-coach-meta"><span className="tour-chapter">{step.tab === 'Home' ? 'Make yourself at home' : step.tab === 'Groups' ? 'Sharing expenses' : step.tab === 'Budget' ? 'A little more clarity' : 'Make it yours'}</span><button type="button" onClick={onClose}>Exit tour</button></div>
      <div className="tour-guide-heading">
        <svg className="tour-guide-art" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="31" cy="33" r="28" fill="var(--mint)" />
          <path d="M19 13h27v40l-5-3-5 3-5-3-5 3-7-3V13Z" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" transform="rotate(-8 32 33)" />
          <path d="m25 22 13-2M25 27l9-1" stroke="var(--sage)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="27" cy="35" r="1.6" fill="var(--accent)" /><circle cx="38" cy="34" r="1.6" fill="var(--accent)" />
          <path d="M28 40q5 5 10-1" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
          <path d="m51 8 1.5 4.5L57 14l-4.5 1.5L51 20l-1.5-4.5L45 14l4.5-1.5L51 8Z" fill="var(--coral)" />
        </svg>
        <div className="tour-guide-intro"><span className={`tour-instruction ${step.action ? 'is-tap' : 'is-look'}`}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{step.action ? <><path d="M9 12V5a2 2 0 0 1 4 0v6l2-1 5 3v5l-3 4h-6l-6-7a2 2 0 0 1 3-2l1 1" /><path d="M3 5 1 4M5 1l1 2M17 3l2-2" /></> : <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>}</svg>
          {step.action ? 'TAP THE HIGHLIGHTED BUTTON' : 'JUST TAKE A LOOK'}</span>
          <small className="tour-instruction-hint">{step.action ? 'Or use the green button below.' : 'Use the green button below to continue.'}</small><div className="tour-progress-copy"><strong>{index + 1}</strong><span>of {tourSteps.length}</span><progress className="tour-progress" aria-label="Tour progress" value={index + 1} max={tourSteps.length} /></div></div>
      </div>
      <h2 id="tour-title" ref={title} tabIndex={-1}>{step.title}</h2>
      <p id="tour-description">{step.text}</p>
      {unavailable && <p className="tour-unavailable" role="status">This section hasn’t loaded. You can continue the tour and revisit it later.</p>}
      <div className="tour-controls"><button type="button" className="help-secondary" disabled={index === 0} onClick={() => setIndex(value => value - 1)}>Previous</button><button type="button" className="primary-button" onClick={next}>{step.next}</button></div>
    </section>
  </section>;
}
