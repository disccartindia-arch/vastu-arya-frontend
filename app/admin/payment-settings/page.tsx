'use client';
/**
 * Admin Payment Settings Page — CONNECTED to /api/payment/settings
 * Manual "Pay by UPI QR" option has been removed; online payments run
 * through Razorpay Checkout (which handles cards, netbanking & UPI natively).
 */
import { useEffect, useState } from 'react';
import { Save, RefreshCw, CheckCircle, AlertCircle, Shield } from 'lucide-react';
import api from '../../../lib/api';

interface Settings {
  razorpayEnabled: boolean;
  codEnabled:      boolean;
  upiEnabled:      boolean;
  fallbackEnabled: boolean;
}

const DEFAULT: Settings = {
  razorpayEnabled: true,
  codEnabled:      false,
  upiEnabled:      false,
  fallbackEnabled: false,
};

export default function PaymentSettingsPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULT);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [toast,    setToast]    = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    api.get('/payment/settings')
      .then(r => {
        const d = r.data.data || r.data || {};
        setSettings({
          razorpayEnabled: d.razorpayEnabled ?? true,
          codEnabled:      d.codEnabled ?? false,
          upiEnabled:      false,
          fallbackEnabled: false,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/payment/settings', {
        ...settings,
        upiEnabled: false,
        fallbackEnabled: false,
      });
      showToast('Payment settings saved successfully!', true);
    } catch {
      showToast('Failed to save settings. Please try again.', false);
    } finally {
      setSaving(false);
    }
  };

  const Toggle = ({ label, desc, field }: { label: string; desc: string; field: 'razorpayEnabled' | 'codEnabled' }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
      <div>
        <p className="font-medium text-gray-800 text-sm">{label}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
      <button
        type="button"
        onClick={() => setSettings(s => ({ ...s, [field]: !s[field] }))}
        className={`relative w-12 h-6 rounded-full transition-colors ${settings[field] ? 'bg-orange-500' : 'bg-gray-300'}`}>
        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${settings[field] ? 'left-7' : 'left-1'}`} />
      </button>
    </div>
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <RefreshCw size={24} className="animate-spin text-orange-500" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Payment Settings</h1>
        <p className="text-sm text-gray-500">Configure active payment methods for Vastu Arya.</p>
      </div>

      {toast && (
        <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium ${toast.ok ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
          {toast.ok ? <CheckCircle size={16} /> : <AlertCircle size={16} />} {toast.msg}
        </div>
      )}

      <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200 text-sm text-blue-700">
        <Shield size={16} className="flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Security Note</p>
          <p className="text-xs mt-0.5">Razorpay KEY SECRET is stored only in backend environment variables. It is never sent to the browser. Only KEY ID is used in frontend.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-semibold text-gray-800 mb-4">Payment Methods</h2>
        <div className="space-y-3">
          <Toggle field="razorpayEnabled" label="Razorpay Online Checkout" desc="Accept Cards, NetBanking, Wallets and UPI securely via Razorpay" />
          <Toggle field="codEnabled"      label="Cash on Delivery"         desc="For product orders only — not for services" />
        </div>
      </div>

      <button
        onClick={save}
        disabled={saving}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white disabled:opacity-60"
        style={{ background: 'linear-gradient(135deg,#FF6B00,#FF9933)' }}>
        {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
        {saving ? 'Saving…' : 'Save Payment Settings'}
      </button>
    </div>
  );
}
