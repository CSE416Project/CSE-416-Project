import type { HomePreview } from '../dashboard/HomeDashboard';
import type { ApiBankAccount } from '../../api/banking.api';

const now = new Date();
const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
const monthKey = (offset: number) => {
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};
// Only passed to tour instances. Real account screens keep their normal API data.
export const tourAccounts: ApiBankAccount[] = [
  { id: 'tour-checking', connectionId: 'tour-bank', institution: 'Demo Bank', nickname: 'Everyday checking', last4: '1234', balanceCents: 245000, hidden: false, status: 'synced', syncedAt: now.getTime() },
  { id: 'tour-savings', connectionId: 'tour-bank', institution: 'Demo Bank', nickname: 'Rainy day savings', last4: '5678', balanceCents: 580000, hidden: false, status: 'synced', syncedAt: now.getTime() },
];
export const tourHome: HomePreview = {
  personal: { month, daysInMonth: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), daysLeft: 12, hasBankConnection: true, lastSyncedAt: now.getTime(),
    categories: [{ key: 'dining', plannedCents: 20000, spentCents: 6500 }, { key: 'groceries', plannedCents: 30000, spentCents: 12000 }, { key: 'transit', plannedCents: 10000, spentCents: 3500 }, { key: 'shopping', plannedCents: 15000, spentCents: 2000 }, { key: 'other', plannedCents: 5000, spentCents: 0 }],
    transactions: { dining: [], groceries: [], transit: [], shopping: [], other: [] } },
  home: { history: [{ month: monthKey(-2), spendingCents: 52000, incomeCents: 120000 }, { month: monthKey(-1), spendingCents: 61000, incomeCents: 120000 }, { month, spendingCents: 24000, incomeCents: 120000 }], pendingPayments: { count: 1, cents: 2000 }, latestExpense: null },
};

export const tourSettlement = {
  expenseIds: ['tour-dinner'], totalCents: 4000,
  expenses: [{ id: 'tour-dinner', title: 'Dinner', outstandingCents: 4000 }],
};
export const tourPayments: import('../../api/settlements.api').SettlementInboxData = {
  userId: 'you', notices: [], batches: [{ id: 'tour-batch', groupId: 'tour-group', groupName: 'Weekend crew', createdAt: now.toISOString(), totalCents: 4000, completed: false,
    expenses: [{ id: 'tour-dinner', title: 'Dinner' }],
    pairs: [{ senderId: 'you', senderName: 'You', recipientId: 'tour-alex', recipientName: 'Alex', amountCents: 2000, confirmedCents: 0, pendingCents: 0, unreportedCents: 2000, pendingPayments: [] }],
  }],
};

export const tourTransaction: import('../../api/banking.api').ApiBankTransaction = {
  id: 'tour-purchase', accountId: 'tour-checking', accountName: 'Everyday checking', institution: 'Demo Bank',
  merchant: 'Corner Market', name: 'Corner Market', date: `${month}-15`, amountCents: 3200,
  pending: false, providerCategory: null, category: 'groceries', excluded: false, note: null,
  reviewed: false, needsReview: true, reviewedAt: null, linkedExpense: null, splits: [],
};
