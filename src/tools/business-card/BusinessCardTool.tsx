import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../../components/Toast';
import { copyTextWithFallback, shareTextLink } from '../../shared/QRCanvas';
import {
  buildVCard,
  fromVcardPrefillFields,
  validateVcardInput,
  type VcardInput,
} from '../vcard/vcard';
import { CardForm } from './CardForm';
import { CardPreview } from './CardPreview';
import { CARD_HEIGHT, CARD_WIDTH, computeCardLayout } from './cardLayout';

interface BusinessCardRouteState {
  prefillFields?: unknown;
}

const EMPTY_VALUES: VcardInput = {
  name: '',
  org: '',
  title: '',
  phone: '',
  email: '',
  website: '',
  address: '',
  note: '',
};

export function BusinessCardTool() {
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [values, setValues] = useState<VcardInput>(() => ({ ...EMPTY_VALUES }));
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const state = location.state as BusinessCardRouteState | null;
    const nextValues = fromVcardPrefillFields(state?.prefillFields);
    if (!nextValues) return;
    setValues(nextValues);
    const nextErrors = validateVcardInput(nextValues);
    if (nextErrors.phone || nextErrors.email || nextErrors.website) {
      setTouched(true);
    }
    void navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  const errors = useMemo(() => validateVcardInput(values), [values]);
  const isValid = !errors.name && !errors.phone && !errors.email && !errors.website;

  const addressTooLong = useMemo(
    () => computeCardLayout(values, CARD_WIDTH, CARD_HEIGHT).contact.overflows,
    [values]
  );

  const vcardPayload = useMemo(() => {
    if (!isValid || addressTooLong) return null;
    try {
      return buildVCard(values);
    } catch {
      return null;
    }
  }, [addressTooLong, isValid, values]);

  const handleChange = <K extends keyof VcardInput>(field: K, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleDownloadPng = async () => {
    setTouched(true);
    if (!isValid || addressTooLong) return;
    setBusy(true);
    try {
      const mod = await import('./card');
      const filename = await mod.downloadBusinessCardPng(values);
      showToast(`Downloaded ${filename}`, { tone: 'success' });
    } catch {
      showToast('Could not generate card PNG', { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleCopyVcard = async () => {
    if (!vcardPayload) return;
    const copied = await copyTextWithFallback(vcardPayload);
    showToast(copied ? 'vCard copied' : 'Copy failed — try again', {
      tone: copied ? 'success' : 'error',
    });
  };

  const handleShare = async () => {
    if (!vcardPayload || !isValid || addressTooLong) return;
    setBusy(true);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        const mod = await import('./card');
        const blob = await mod.renderBusinessCardBlob(values);
        const filename = mod.sanitizeCardFilename(values.name);
        const file = new File([blob], filename, { type: 'image/png' });
        if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: values.name.trim(), files: [file] });
          return;
        }
      }
      const result = await shareTextLink({
        title: values.name.trim(),
        text: vcardPayload,
      });
      if (result === 'shared' || result === 'cancelled') return;
      const copied = await copyTextWithFallback(vcardPayload);
      showToast(copied ? 'Share unavailable — vCard copied' : 'Share not supported here', {
        tone: copied ? 'success' : 'error',
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      showToast('Could not share business card', { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-5 lg:space-y-0">
      <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5">
        <CardForm
          values={values}
          errors={errors}
          touched={touched}
          addressTooLong={addressTooLong}
          onChange={handleChange}
          onBlur={() => setTouched(true)}
        />
      </section>

      <CardPreview
        values={values}
        vcardPayload={vcardPayload}
        addressTooLong={addressTooLong}
        busy={busy}
        onDownloadPng={() => void handleDownloadPng()}
        onCopyVcard={() => void handleCopyVcard()}
        onShare={() => void handleShare()}
      />
    </div>
  );
}
