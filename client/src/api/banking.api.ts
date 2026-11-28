import { apiRequest } from './client';

export type ApiBankAccount = {
  id: string; connectionId: string; institution: string; nickname: string; last4: string; balanceCents: number;
  hidden: boolean; status: 'synced' | 'needs-attention'; statusDetail?: string; syncedAt: number | null;
};
type Accounts = { accounts: ApiBankAccount[] };
export type BankBudgetCategory = 'dining' | 'groceries' | 'transit' | 'shopping' | 'other';
export type BankReviewCategory = BankBudgetCategory | 'income';
export type ApiBankTransaction = {
  id: string; accountId: string; accountName: string; institution: string; merchant: string; name: string;
  date: string; amountCents: number; pending: boolean; providerCategory: string | null;
  source?: 'bank' | 'group_payment'; category: BankReviewCategory | null; excluded: boolean; note: string | null; reviewed: boolean; needsReview?: boolean; reviewedAt: number | null;
  linkedExpense: { id: string; title: string; groupName: string; personalBudgetCents: number | null } | null;
  groupPayment?: { id: string; groupId: string; groupName: string; recipientName: string; method: string } | null;
  splits: { id: string; category: BankBudgetCategory; amountCents: number }[];
};
export type TransactionReview = {
  category: BankReviewCategory | null; excluded: boolean; note: string | null; reviewed: boolean;
  splits: { category: BankBudgetCategory; amountCents: number }[];
};
export type ExpenseMatchSuggestion = {
  id: string; merchant: string; name: string; amountCents: number; date: string; accountName: string;
  institution: string; score: number; reasons: string[];
};

export const bankingApi = {
  accounts: () => apiRequest<Accounts>('/banking/accounts'),
  linkToken: (connectionId?: string) => apiRequest<{ linkToken: string }>('/banking/link-token', { method: 'POST', body: JSON.stringify(connectionId ? { connectionId } : {}) }),
  exchange: (publicToken: string) => apiRequest<Accounts>('/banking/exchange', { method: 'POST', body: JSON.stringify({ publicToken }) }),
  reauthenticated: (connectionId: string) => apiRequest<Accounts>(`/banking/connections/${connectionId}/reauthenticated`, { method: 'POST' }),
  update: (id: string, patch: { nickname?: string | null; hidden?: boolean }) => apiRequest<Accounts>(`/banking/accounts/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  disconnect: (connectionId: string) => apiRequest<void>(`/banking/connections/${connectionId}`, { method: 'DELETE' }),
  sync: () => apiRequest<Accounts & { added: number }>('/banking/sync', { method: 'POST' }),
  expenseMatches: (amountCents: number, date: string, merchant: string, signal?: AbortSignal, query = '') => {
    const params = new URLSearchParams();
    if (amountCents > 0) params.set('amountCents', String(amountCents));
    if (date) params.set('date', date);
    if (query.trim()) params.set('query', query.trim());
    if (merchant.trim()) params.set('merchant', merchant.trim());
    return apiRequest<{ suggestions: ExpenseMatchSuggestion[] }>(`/banking/expense-matches?${params}`, { signal });
  },
  transactions: (status: 'all' | 'unreviewed' | 'reviewed' | 'excluded' = 'unreviewed', query = '', month = '') => {
    const params = new URLSearchParams({ status });
    if (query.trim()) params.set('query', query.trim());
    if (month) params.set('month', month);
    return apiRequest<{ transactions: ApiBankTransaction[] }>(`/banking/transactions?${params}`);
  },
  reviewTransaction: (id: string, review: TransactionReview) =>
    apiRequest<{ transaction: ApiBankTransaction }>(`/banking/transactions/${id}/review`, { method: 'PUT', body: JSON.stringify(review) }),
};

type PlaidHandler = { open: () => void; destroy: () => void };
type PlaidLink = { create: (config: { token: string; receivedRedirectUri?: string; onSuccess: (publicToken: string) => void; onExit: () => void }) => PlaidHandler };
const scriptUrl = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';

function loadPlaid(): Promise<PlaidLink> {
  const existing = (window as unknown as { Plaid?: PlaidLink }).Plaid;
  if (existing) return Promise.resolve(existing);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = scriptUrl; script.async = true;
    script.onload = () => resolve((window as unknown as { Plaid: PlaidLink }).Plaid);
    script.onerror = () => reject(new Error('Could not load Plaid Link'));
    document.head.appendChild(script);
  });
}

// Banks that use OAuth (Chase and most large banks) send the user to the bank's own site and then back to the app,
// which reloads the page and loses everything in memory. The link token has to survive that trip, so it is kept for
// the length of the tab until Link finishes.
const pendingKey = 'divvy.plaid.pending-link';
export type PendingLink = { linkToken: string; connectionId?: string };

const storage = () => { try { return window.sessionStorage; } catch { return null; } };

export function takePendingLink(): PendingLink | null {
  const store = storage();
  try {
    const raw = store?.getItem(pendingKey);
    store?.removeItem(pendingKey);
    const value = raw ? JSON.parse(raw) as Partial<PendingLink> : null;
    return value && typeof value.linkToken === 'string' ? { linkToken: value.linkToken, connectionId: value.connectionId } : null;
  } catch { return null; }
}

const savePendingLink = (pending: PendingLink) => { try { storage()?.setItem(pendingKey, JSON.stringify(pending)); } catch { /* Link still works for banks without a redirect. */ } };
const clearPendingLink = () => { try { storage()?.removeItem(pendingKey); } catch { /* nothing to clear */ } };

/**
 * Opens Plaid Link; resolves with a public token, or null if the user closed it. `connectionId` marks a repair of an
 * existing connection, and `receivedRedirectUri` resumes a bank login that returned from an OAuth redirect.
 */
export async function openPlaidLink(linkToken: string, options: { connectionId?: string; receivedRedirectUri?: string } = {}): Promise<string | null> {
  const plaid = await loadPlaid();
  if (!options.receivedRedirectUri) savePendingLink({ linkToken, connectionId: options.connectionId });
  return new Promise(resolve => {
    const handler = plaid.create({
      token: linkToken,
      ...(options.receivedRedirectUri ? { receivedRedirectUri: options.receivedRedirectUri } : {}),
      onSuccess: publicToken => { clearPendingLink(); handler.destroy(); resolve(publicToken); },
      onExit: () => { clearPendingLink(); handler.destroy(); resolve(null); },
    });
    handler.open();
  });
}
