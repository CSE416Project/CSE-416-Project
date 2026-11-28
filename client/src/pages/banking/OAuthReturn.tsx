import { useEffect, useRef, useState } from 'react';
import { bankingApi, openPlaidLink, takePendingLink } from '../../api/banking.api';
import './banking.css';

/** Where to land afterwards: the bank screen, which loads the accounts it just connected. */
export const OAUTH_DONE_URL = '/#/preview/banking';

/**
 * The page a bank sends the user back to after they approve access at the bank's own site (the "Allowed redirect URI"
 * in the Plaid dashboard). It reopens Link with the saved token and this page's address so Link can finish the
 * connection, then completes it the same way the Connect button does.
 */
export default function OAuthReturn({ onDone = (url: string) => window.location.replace(url) }: { onDone?: (url: string) => void }) {
  const started = useRef(false);
  const [message, setMessage] = useState('Finishing your bank connection…');

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const pending = takePendingLink();
    if (!pending) { setMessage('This bank connection expired. Go back to the app and connect again.'); return; }
    (async () => {
      try {
        const publicToken = await openPlaidLink(pending.linkToken, { connectionId: pending.connectionId, receivedRedirectUri: window.location.href });
        if (publicToken) {
          if (pending.connectionId) await bankingApi.reauthenticated(pending.connectionId);
          else await bankingApi.exchange(publicToken);
        }
        onDone(OAUTH_DONE_URL);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'We could not finish connecting your bank.');
      }
    })();
  }, [onDone]);

  return <main className="banking-workspace">
    <header className="bank-header"><div><h1>Connecting your bank</h1></div></header>
    <p className="bank-caption" role="status">{message}</p>
    {message !== 'Finishing your bank connection…' && <p className="bank-caption"><a href={OAUTH_DONE_URL}>Back to connected accounts</a></p>}
  </main>;
}
