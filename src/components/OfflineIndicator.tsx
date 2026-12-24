import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { UiIcon } from '../icons';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-3 top-3 z-40 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-slate-900 bg-[#FFF0B3] px-3 py-1 text-xs font-semibold text-slate-900 sm:top-[68px]"
    >
      <UiIcon name="offline" className="h-3.5 w-3.5" />
      <span>Offline — working locally</span>
    </div>
  );
}
