import BackArrow from '../../components/common/BackArrow';
import './help.css';

export default function HelpCenter({ onBack, onStartTour }: { onBack: () => void; onStartTour: () => void }) {
  return <main className="settings-screen help-center">
    <header className="subscreen-heading"><button type="button" onClick={onBack} aria-label="Back to Settings"><BackArrow /></button><h1>Help</h1></header>
    <section className="help-welcome"><span className="help-eyebrow">GET TO KNOW DIVVY</span><h2>Get to know Divvy.</h2><p>Learn to split expenses and track your budget, step by step.</p><button autoFocus className="primary-button" type="button" onClick={onStartTour}>Start guided tour</button><small>About 4 minutes · exit anytime · no account changes</small></section>
      <h2 className="help-section-title">Quick answers</h2>
      <details><summary>Does Divvy transfer money?</summary><p>No. Pay using your preferred payment method outside Divvy, then record it in the expense. The recipient confirms receipt.</p></details>
      <details><summary>Do I need to connect a bank?</summary><p>No. You can create groups and enter expenses manually. A bank connection adds imported transactions for your personal budget.</p></details>
      <details><summary>Why is my share in my personal budget?</summary><p>Your share of a group expense is part of your spending. If you paid the full bill, link the matching bank charge so the app counts only your share.</p></details>
      <details><summary>How can I protect my account?</summary><p>Go to Profile → Account settings → Recovery codes. Generate codes and save them privately so you can recover your account if you forget your password.</p></details>
  </main>;
}
