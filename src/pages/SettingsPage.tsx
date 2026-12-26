import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { BusinessDetailsSection } from '../components/BusinessDetailsSection';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useToast } from '../components/Toast';
import { UiIcon } from '../icons';
import { applyRouteMeta } from '../seo/meta';
import { clearAllData, exportAllData, importAllData } from '../storage/backup';

const CLEAR_CONFIRM_WORD = 'DELETE';

interface SettingsPageProps {
  onDataChanged: () => void;
}

export function SettingsPage({ onDataChanged }: SettingsPageProps) {
  useEffect(() => {
    applyRouteMeta({
      title: 'Settings — SalesKit',
      description: 'Manage local business details, JSON backups, and device storage for SalesKit.',
      pathname: '/settings',
      indexable: false,
    });
  }, []);

  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const handleExport = async () => {
    setBackupError(null);
    try {
      const payload = await exportAllData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sales-tools-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast('Backup exported as JSON.', { tone: 'success' });
    } catch {
      setBackupError('Could not export your data.');
    }
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBackupError(null);
    try {
      const text = await file.text();
      await importAllData(text);
      setReloadToken((prev) => prev + 1);
      onDataChanged();
      showToast('Backup imported and merged.', { tone: 'success' });
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'Failed to import backup file.');
    }
  };

  const handleClearAll = async () => {
    if (confirmText.trim() !== CLEAR_CONFIRM_WORD) return;
    try {
      await clearAllData();
      setReloadToken((prev) => prev + 1);
      setShowClearConfirm(false);
      setConfirmText('');
      setBackupError(null);
      onDataChanged();
      showToast('All local data cleared.', { tone: 'default' });
    } catch {
      setBackupError('Could not clear local data.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 pt-2 sm:pt-0">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="text-sm text-slate-600">
          Your data stays on this device. No account, no cloud sync.
        </p>
      </div>

      <BusinessDetailsSection reloadToken={reloadToken} />

      <section className="space-y-4 rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Backup &amp; restore</h2>
          <p className="mt-1 text-sm text-slate-600">
            Clearing browser data, using private mode, or switching devices will lose your saved
            details and tools data. Export a JSON backup regularly.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <UiIcon name="download" className="h-4 w-4" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-slate-900 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            <UiIcon name="upload" className="h-4 w-4" />
            <span>Import JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(event) => void handleImportFile(event)}
            className="hidden"
          />
        </div>

        {backupError && (
          <p role="alert" className="text-sm font-medium text-rose-600">
            {backupError}
          </p>
        )}

        <div className="border-t border-slate-200 pt-4">
          {!showClearConfirm ? (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-rose-600 bg-[#FFD9CC]/40 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-[#FFD9CC]/70"
            >
              <UiIcon name="trash" className="h-4 w-4" />
              <span>Clear all data</span>
            </button>
          ) : (
            <div className="space-y-3 rounded-xl border-[1.5px] border-rose-600 bg-rose-50 p-4">
              <p className="text-sm text-rose-900">
                This permanently deletes saved business details, leads, quotes, invoices, custom
                message templates, recent payees and numbers, and preferences from this device.
                This cannot be undone. Type <strong>{CLEAR_CONFIRM_WORD}</strong> to confirm.
              </p>
              <label htmlFor="clear-confirm-input" className="sr-only">
                Type {CLEAR_CONFIRM_WORD} to confirm clearing all data
              </label>
              <input
                id="clear-confirm-input"
                type="text"
                value={confirmText}
                onChange={(event) => setConfirmText(event.target.value)}
                placeholder={`Type ${CLEAR_CONFIRM_WORD}`}
                className="min-h-11 w-full rounded-xl border-[1.5px] border-rose-600 bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none"
              />
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  disabled={confirmText.trim() !== CLEAR_CONFIRM_WORD}
                  onClick={() => void handleClearAll()}
                  className="min-h-11 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Confirm clear all
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowClearConfirm(false);
                    setConfirmText('');
                  }}
                  className="min-h-11 rounded-xl border-[1.5px] border-slate-900 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <PWAInstallButton />
    </div>
  );
}
