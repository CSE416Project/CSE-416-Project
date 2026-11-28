import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

const api = vi.hoisted(() => ({
  takePendingLink: vi.fn(), openPlaidLink: vi.fn(), exchange: vi.fn(), reauthenticated: vi.fn(),
}));
vi.mock('../../api/banking.api', () => ({
  takePendingLink: api.takePendingLink,
  openPlaidLink: api.openPlaidLink,
  bankingApi: { exchange: api.exchange, reauthenticated: api.reauthenticated },
}));

import OAuthReturn, { OAUTH_DONE_URL } from './OAuthReturn';

beforeEach(() => { Object.values(api).forEach(mock => mock.mockReset()); });

describe('returning from a bank that signs in on its own site', () => {
  it('reopens Link with the saved token and this page address, then connects the new account', async () => {
    api.takePendingLink.mockReturnValue({ linkToken: 'link-token-1' });
    api.openPlaidLink.mockResolvedValue('public-token-1');
    api.exchange.mockResolvedValue({ accounts: [] });
    const onDone = vi.fn();
    render(<OAuthReturn onDone={onDone} />);
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(OAUTH_DONE_URL));
    expect(api.openPlaidLink).toHaveBeenCalledWith('link-token-1', { connectionId: undefined, receivedRedirectUri: window.location.href });
    expect(api.exchange).toHaveBeenCalledWith('public-token-1');
    expect(api.reauthenticated).not.toHaveBeenCalled();
  });

  it('marks an existing connection as repaired instead of creating a new one', async () => {
    api.takePendingLink.mockReturnValue({ linkToken: 'link-token-2', connectionId: 'conn-9' });
    api.openPlaidLink.mockResolvedValue('public-token-2');
    api.reauthenticated.mockResolvedValue({ accounts: [] });
    const onDone = vi.fn();
    render(<OAuthReturn onDone={onDone} />);
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(OAUTH_DONE_URL));
    expect(api.reauthenticated).toHaveBeenCalledWith('conn-9');
    expect(api.exchange).not.toHaveBeenCalled();
  });

  it('goes back without connecting anything when the user closes Link', async () => {
    api.takePendingLink.mockReturnValue({ linkToken: 'link-token-3' });
    api.openPlaidLink.mockResolvedValue(null);
    const onDone = vi.fn();
    render(<OAuthReturn onDone={onDone} />);
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(OAUTH_DONE_URL));
    expect(api.exchange).not.toHaveBeenCalled();
  });

  it('explains an expired connection when there is no saved token, without opening Link', async () => {
    api.takePendingLink.mockReturnValue(null);
    const onDone = vi.fn();
    render(<OAuthReturn onDone={onDone} />);
    expect(await screen.findByText(/connection expired/i)).toBeTruthy();
    expect(api.openPlaidLink).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: /back to connected accounts/i }).getAttribute('href')).toBe(OAUTH_DONE_URL);
  });

  it('shows the problem and stays on the page when connecting fails', async () => {
    api.takePendingLink.mockReturnValue({ linkToken: 'link-token-4' });
    api.openPlaidLink.mockResolvedValue('public-token-4');
    api.exchange.mockRejectedValue(new Error('Bank connections are not configured on this server'));
    const onDone = vi.fn();
    render(<OAuthReturn onDone={onDone} />);
    expect(await screen.findByText('Bank connections are not configured on this server')).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();
  });
});
