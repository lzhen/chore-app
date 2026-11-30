import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordSupportIntent } from '../utils/supportEvidence';
import { AccountTools } from './AccountTools';

interface AccountSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  embedded?: boolean;
}

export function AccountSettings({ isOpen, onClose, embedded=false }: AccountSettingsProps) {
  const { user, signOut, deleteAccount } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutFailed(false);
    try {
      const { error } = await signOut();
      setSignOutFailed(Boolean(error));
    } catch {
      setSignOutFailed(true);
    } finally {
      setSigningOut(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    const result = await deleteAccount();
    if (result.error) {
      setError('We could not delete your account. Please try again.');
      setDeleting(false);
    }
  };

  return (
    <div className={embedded?"chore-account-page":"fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"}>
      <section
        className={embedded ? "nesmi-page-content nesmi-account" : "fluent-card nesmi-account w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-fluent-xl sm:rounded-fluent-lg p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"}
        role={embedded?undefined:"dialog"}
        aria-modal={embedded?undefined:true}
        aria-labelledby="account-settings-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="account-settings-title" className="nesmi-page-title">Account</h2>
            <p className="mt-1 text-sm text-content-secondary">{user?.email}</p>
          </div>
          <button hidden={embedded} onClick={onClose} className="p-2 text-content-secondary hover:text-content-primary" aria-label="Close account settings">✕</button>
        </div>

        <AccountTools/>

        <div className="mt-6 border-t border-border pt-5">
          <h3 className="font-medium text-content-primary">Privacy</h3>
          <p className="mt-1 text-sm text-content-secondary">Learn what information Nesmi stores and how it is used.</p>
          <a className="mt-2 inline-block text-sm text-brand hover:underline" href={`${import.meta.env.BASE_URL}privacy.html`} target="_blank" rel="noreferrer">View Privacy Policy</a>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <h3 className="font-medium text-content-primary">Support</h3>
          <p className="mt-1 text-sm text-content-secondary">Get help with Nesmi by contacting the Empathie team.</p>
          <a
            className="mt-2 inline-block text-sm text-brand hover:underline"
            href="mailto:care@empathie.ai"
            onClick={() => recordSupportIntent()}
          >
            Contact support
          </a>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="chore-button secondary mt-6"
        >
          {signingOut ? 'Signing out…' : 'Sign Out'}
        </button>
        {signOutFailed && <p className="mt-3 text-sm text-red-500" role="alert">We could not sign you out. Please try again.</p>}

        <div className="mt-6 border-t border-border pt-5">
          <h3 className="font-medium text-red-500">Delete account</h3>
          <p className="mt-1 text-sm text-content-secondary">Permanently deletes your sign-in and profile. This cannot be undone.</p>
          {error && <p className="mt-3 text-sm text-red-500" role="alert">{error}</p>}
          {!confirming ? (
            <button onClick={() => setConfirming(true)} className="mt-4 rounded-fluent-sm border border-red-500 px-4 py-2 text-sm text-red-500 hover:bg-red-500/10">Delete my account</button>
          ) : (
            <div className="mt-4 rounded-fluent-sm border border-red-500/40 bg-red-500/10 p-4">
              <p className="text-sm text-content-primary">Are you sure you want to permanently delete your account?</p>
              <div className="mt-3 flex gap-3">
                <button onClick={handleDelete} disabled={deleting} className="rounded-fluent-sm bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-60">{deleting ? 'Deleting…' : 'Delete permanently'}</button>
                <button onClick={() => setConfirming(false)} disabled={deleting} className="rounded-fluent-sm border border-border px-4 py-2 text-sm text-content-primary">Cancel</button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
