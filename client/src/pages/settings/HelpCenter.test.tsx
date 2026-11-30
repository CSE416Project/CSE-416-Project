import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import HelpCenter from './HelpCenter';
import ProfileSettings from './ProfileSettings';

vi.mock('../../components/auth/GoogleSignInButton', () => ({ default: () => null }));
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const user = { id: 'demo', name: 'Test', username: 'test', email: 'test@example.com', phone: null, birthday: '', bio: '', photoUrl: null, hasGoogle: false, hasPassword: true, createdAt: '2026-01-01' };

describe('Help center', () => {
  it('launches the app tour instead of showing imitation demo cards', () => {
    const start = vi.fn(); const back = vi.fn();
    render(<HelpCenter onBack={back} onStartTour={start} />);
    click('Start guided tour'); expect(start).toHaveBeenCalledOnce();
    expect(screen.queryByText('Calculate sample split')).not.toBeInTheDocument();
    click('Back to Settings'); expect(back).toHaveBeenCalledOnce();
  });
  it('opens from Settings and passes the tour action to the app', () => {
    const root = vi.fn(); const start = vi.fn();
    render(<ProfileSettings user={user} onStartTour={start} onUserChange={() => {}} onLogout={() => {}} onRootChange={root} />);
    click(/^Help /); expect(root).toHaveBeenLastCalledWith(false);
    click('Start guided tour'); expect(start).toHaveBeenCalledOnce();
    click('Back to Settings'); expect(root).toHaveBeenLastCalledWith(true);
  });
});
