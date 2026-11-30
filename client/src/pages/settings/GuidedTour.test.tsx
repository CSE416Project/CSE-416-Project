import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GuidedTour, { tourSteps } from './GuidedTour';
import App from '../../App';

vi.mock('../../components/auth/GoogleSignInButton', () => ({ default: () => null }));
const user = { id: 'tour-user', name: 'Test', username: 'test', email: 'test@example.com', phone: null, birthday: '', bio: '', photoUrl: null, hasGoogle: false, hasPassword: true, createdAt: '2026-01-01' };
beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'Offline for this test' }), { status: 503 })));
});
afterEach(() => vi.unstubAllGlobals());
const advance = (name: string) => fireEvent.click(within(screen.getByRole('region', { name: 'Guided app tour' })).getAllByRole('button', { name }).at(-1)!);

describe('guided app tour', () => {
  it('renders real screens through every step, including no-bank and offline accounts, without mutations', () => {
    const close = vi.fn(); const { container } = render(<GuidedTour user={user} onClose={close} />);
    expect(container.querySelector('.home-screen')).toBeInTheDocument();
    for (const step of tourSteps) {
      expect(screen.getByRole('heading', { name: step.title })).toHaveFocus();
      expect(container.querySelector('.tour-screen')).toHaveAttribute('inert');
      if (step.page === 'home') expect(container.querySelector('.home-hero')).toHaveTextContent('$240.00');
      if (step.page === 'banking') { expect(container.querySelector('.banking-workspace')).not.toHaveTextContent('Needs attention'); expect(container).toHaveTextContent('Everyday checking'); }
      if (step.page === 'entry') expect(container.querySelector('.expense-entry-screen')).toBeInTheDocument();
      if (step.page === 'split') expect(container.querySelector('.split-modes')).toHaveTextContent('Equal split');
      if (step.page === 'send-payment') expect(container.querySelector('.send-member')).toHaveTextContent('I sent $20.00');
      if (step.sample) expect(container.querySelector(step.target), `Missing target: ${step.target}`).toBeInTheDocument();
      advance(step.next);
    }
    expect(close).toHaveBeenCalledOnce();
    for (const [, options] of vi.mocked(fetch).mock.calls) expect(options?.method ?? 'GET').toBe('GET');
  });
  it('supports previous and Escape from the tour', () => {
    const close = vi.fn(); render(<GuidedTour user={user} onClose={close} />);
    advance('See my spending');
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByRole('heading', { name: 'Start with Home' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('heading', { name: 'Start with Home' }), { key: 'Escape' });
    expect(close).toHaveBeenCalledOnce();
  });
  it('launches from App settings and returns to Help, with replay available', () => {
    render(<App initialUser={user} groupFixtures={[]} friendFixtures={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Profile' }));
    fireEvent.click(screen.getByRole('button', { name: /^Help / }));
    fireEvent.click(screen.getByRole('button', { name: 'Start guided tour' }));
    expect(screen.getByRole('heading', { name: 'Start with Home' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exit tour' }));
    expect(screen.getByRole('button', { name: 'Start guided tour' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Start guided tour' }));
    expect(screen.getByRole('heading', { name: 'Start with Home' })).toHaveFocus();
  });
});
