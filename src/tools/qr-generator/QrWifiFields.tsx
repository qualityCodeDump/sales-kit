import type { WifiSecurity } from './qr';

interface QrWifiFieldsProps {
  ssid: string;
  password: string;
  security: WifiSecurity;
  hidden: boolean;
  invalid: boolean;
  inputClass: string;
  onSsidChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSecurityChange: (value: WifiSecurity) => void;
  onHiddenChange: (value: boolean) => void;
  onBlur: () => void;
}

export function QrWifiFields({
  ssid,
  password,
  security,
  hidden,
  invalid,
  inputClass,
  onSsidChange,
  onPasswordChange,
  onSecurityChange,
  onHiddenChange,
  onBlur,
}: QrWifiFieldsProps) {
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="qr-wifi-ssid" className="block text-sm font-semibold text-slate-900">
          Network name (SSID)
        </label>
        <input
          id="qr-wifi-ssid"
          type="text"
          value={ssid}
          onChange={(event) => onSsidChange(event.target.value)}
          onBlur={onBlur}
          placeholder="Office WiFi"
          aria-invalid={invalid}
          className={`mt-1 ${inputClass}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
        <div>
          <label htmlFor="qr-wifi-pass" className="block text-sm font-semibold text-slate-900">
            Password <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="qr-wifi-pass"
            type="text"
            autoComplete="off"
            value={password}
            disabled={security === 'None'}
            onChange={(event) => onPasswordChange(event.target.value)}
            placeholder={security === 'None' ? 'No password' : 'Enter password'}
            className={`mt-1 ${inputClass} disabled:bg-slate-100 disabled:text-slate-400`}
          />
        </div>

        <div>
          <label htmlFor="qr-wifi-sec" className="block text-sm font-semibold text-slate-900">
            Security
          </label>
          <select
            id="qr-wifi-sec"
            value={security}
            onChange={(event) => onSecurityChange(event.target.value as WifiSecurity)}
            className={`mt-1 ${inputClass}`}
          >
            <option value="WPA">WPA/WPA2</option>
            <option value="WEP">WEP</option>
            <option value="None">None</option>
          </select>
        </div>
      </div>

      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-slate-900/20 bg-slate-50 px-3 text-sm text-slate-800">
        <input
          type="checkbox"
          checked={hidden}
          onChange={(event) => onHiddenChange(event.target.checked)}
          className="h-4 w-4 accent-indigo-600"
        />
        Hidden network
      </label>
    </div>
  );
}
