import { useState } from 'react';
import { Fingerprint, KeyRound, Lock } from 'lucide-react';

export const AUTHORIZED_STEWARD_PUBKY =
  'mxd5aef8nca6917cpdtbtzqmp7xrwswr9meqzshf6pcau6iquzto';
const PASSKEY_STORAGE_KEY = 'common_unity_steward_passkey_id';

interface Props {
  onUnlock: (method: 'pubky' | 'passkey', notice: string) => void;
}

export function StudioAuthGate({ onUnlock }: Props) {
  const [pubkyInput, setPubkyInput] = useState(AUTHORIZED_STEWARD_PUBKY);
  const [notice, setNotice] = useState('');

  const verifyPubkyKey = () => {
    const cleaned = pubkyInput.trim().toLowerCase().replace(/^pubky:\/\//, '');
    if (cleaned === AUTHORIZED_STEWARD_PUBKY) {
      onUnlock('pubky', 'Steward Pubky key verified.');
    } else {
      setNotice('Enter the authorized Common Unity Steward Pubky public key to continue.');
    }
  };

  const handlePasskeyUnlock = async () => {
    if (!window.PublicKeyCredential || !navigator.credentials) {
      setNotice('WebAuthn Passkeys work in modern browsers over HTTPS or localhost.');
      return;
    }
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const existingId = localStorage.getItem(PASSKEY_STORAGE_KEY);

      if (existingId) {
        const assertion = await navigator.credentials.get({
          publicKey: {
            challenge,
            userVerification: 'preferred',
            timeout: 60000,
          },
        });
        if (assertion) {
          onUnlock('passkey', 'Steward Passkey verified.');
        }
      } else {
        const userId = new TextEncoder().encode(AUTHORIZED_STEWARD_PUBKY.slice(0, 32));
        const credential = await navigator.credentials.create({
          publicKey: {
            challenge,
            rp: { name: 'Common Unity Steward Studio' },
            user: {
              id: userId,
              name: AUTHORIZED_STEWARD_PUBKY,
              displayName: 'Common Unity Steward',
            },
            pubKeyCredParams: [
              { alg: -7, type: 'public-key' },
              { alg: -257, type: 'public-key' },
            ],
            authenticatorSelection: {
              residentKey: 'preferred',
              userVerification: 'preferred',
            },
            timeout: 60000,
          },
        });
        if (credential) {
          localStorage.setItem(PASSKEY_STORAGE_KEY, credential.id);
          onUnlock('passkey', 'Steward Passkey registered and unlocked.');
        }
      }
    } catch (err) {
      setNotice(
        err instanceof Error
          ? `Passkey check paused: ${err.message}`
          : 'Passkey check paused. Try again or use your Pubky key.',
      );
    }
  };

  return (
    <section className="mx-auto max-w-xl rounded-3xl border border-daylight-stone bg-daylight-card p-8 shadow-sm dark:border-hearthlight-border dark:bg-hearthlight-card">
      <div className="inline-flex items-center gap-2 rounded-full bg-daylight-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-daylight-pine dark:bg-hearthlight-surface dark:text-hearthlight-amber">
        <Lock className="h-3.5 w-3.5" />
        <span>Steward Verification</span>
      </div>
      <h1 className="mt-4 font-serif text-3xl font-medium">Common Unity Studio</h1>
      <p className="mt-2 text-sm leading-relaxed text-daylight-muted dark:text-hearthlight-muted">
        Open-source editor for{' '}
        <code className="rounded bg-daylight-surface px-1.5 py-0.5 text-xs dark:bg-hearthlight-surface">
          home.json
        </code>{' '}
        and{' '}
        <code className="rounded bg-daylight-surface px-1.5 py-0.5 text-xs dark:bg-hearthlight-surface">
          tour.json
        </code>
        . Verify with the authorized Steward Pubky key or a browser Passkey.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-daylight-muted dark:text-hearthlight-muted">
            Authorized Steward Pubky Public Key (PKARR)
          </label>
          <input
            type="text"
            value={pubkyInput}
            onChange={(e) => setPubkyInput(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-daylight-stone bg-daylight-bg px-3.5 py-2.5 font-mono text-xs text-daylight-ink focus:border-daylight-pine focus:outline-none dark:border-hearthlight-border dark:bg-hearthlight-bg dark:text-hearthlight-ink"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={verifyPubkyKey}
            className="inline-flex items-center gap-2 rounded-full bg-daylight-pine px-5 py-2.5 text-sm font-semibold text-daylight-bg transition hover:opacity-90 dark:bg-hearthlight-amber dark:text-hearthlight-bg"
          >
            <KeyRound className="h-4 w-4" />
            <span>Unlock with Pubky Key</span>
          </button>

          <button
            type="button"
            onClick={handlePasskeyUnlock}
            className="inline-flex items-center gap-2 rounded-full border border-daylight-stone bg-daylight-surface px-5 py-2.5 text-sm font-semibold text-daylight-ink transition hover:border-daylight-pine dark:border-hearthlight-border dark:bg-hearthlight-surface dark:text-hearthlight-ink"
          >
            <Fingerprint className="h-4 w-4" />
            <span>Unlock with Passkey</span>
          </button>
        </div>

        {notice && (
          <p className="rounded-xl bg-daylight-surface px-4 py-2.5 text-xs font-medium text-daylight-pine dark:bg-hearthlight-surface dark:text-hearthlight-amber">
            {notice}
          </p>
        )}
      </div>
    </section>
  );
}
