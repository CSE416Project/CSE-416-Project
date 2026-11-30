import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ConnectedAccounts from '../banking/ConnectedAccounts';
import HomeDashboard from '../dashboard/HomeDashboard';
import { tourAccounts, tourHome } from './tourFixtures';

afterEach(() => vi.unstubAllGlobals());
describe('tour sample data', () => {
  it('renders healthy demo accounts without loading the user’s connections', () => {
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    render(<ConnectedAccounts previewAccounts={tourAccounts} />);
    expect(screen.getByText('Everyday checking')).toBeInTheDocument();
    expect(screen.queryByText('Needs attention')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it('still shows genuine connection warnings outside the tour', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ accounts: [{ ...tourAccounts[0], status: 'needs-attention', statusDetail: 'Consent expired' }] }), { status: 200 })));
    render(<ConnectedAccounts />);
    expect(await screen.findByText('Consent expired')).toBeInTheDocument();
    expect(screen.getByText('Needs attention')).toBeInTheDocument();
  });
  it('shows populated Home sections without requesting live dashboard data', () => {
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    render(<HomeDashboard userName="Test" preview={tourHome} onNavigate={() => {}} />);
    expect(screen.getByRole('region', { name: 'Budget summary' })).toHaveTextContent('$240.00');
    expect(screen.getByRole('region', { name: 'Your to-dos' })).toBeInTheDocument();
    expect(screen.getByText('Spending & income')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
