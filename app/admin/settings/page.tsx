'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { settingsAPI } from '../../../lib/api';
import toast from 'react-hot-toast';
import { Save, Globe, Users, CreditCard, Sparkles, ArrowRight } from 'lucide-react';

const SHORTCUTS = [
  { href: '/admin/website-editor',   icon: Globe,      label: 'Website Editor',   desc: 'Hero, stats, contact & FX' },
  { href: '/admin/about',            icon: Users,      label: 'About Page',       desc: 'Doctor bio, credentials & stats' },
  { href: '/admin/payment-settings', icon: CreditCard, label: 'Payment Settings', desc: 'UPI IDs, Razorpay & COD' },
  { href: '/admin/ai-settings',      icon: Sparkles,   label: 'AI Vastu Guide',   desc: 'Prompt, CTA & suggestions' },
];

export default function SettingsPage() {
  const [s, setS] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const f = (path:string, val:any) => setS((prev:any)=>{const r={...prev};const keys=path.split('.');let o=r;keys.slice(0,-1).forEach((k:string)=>{o[k]={...(o[k]||{})};o=o[k];});o[keys[keys.length-1]]=val;return r;});
  useEffect(()=>{settingsAPI.get().then(r=>setS(r.data.data||{})).catch(()=>{}).finally(()=>setLoading(false));}, []);
  const save=async()=>{setSaving(true);try{await settingsAPI.update(s);toast.success('Settings saved!');}catch{toast.error('Failed');}finally{setSaving(false);}};
  if(loading)return<div className="flex items-center justify-center h-64"><div className="text-4xl animate-spin">🕉️</div></div>;
  const renderField = (label: string, path: string, type = 'text', placeholder = '') => (
    <div key={path}>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      <input
        type={type}
        value={path.split('.').reduce((o: any, k) => o?.[k], s) ?? ''}
        onChange={e => f(path, type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 border border-orange-200 rounded-xl text-sm focus:outline-none focus:border-primary"
      />
    </div>
  );
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-800">Site Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Global configuration for Vastu Arya</p>
        </div>
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark disabled:opacity-60"><Save size={14}/>{saving?'Saving…':'Save All'}</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SHORTCUTS.map(sc => {
          const Icon = sc.icon;
          return (
            <Link key={sc.href} href={sc.href} className="flex items-center gap-3 p-3.5 bg-white rounded-2xl border border-orange-100 hover:border-primary/40 hover:shadow-sm transition-all group">
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-primary flex items-center justify-center flex-shrink-0"><Icon size={17}/></div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-800 leading-tight">{sc.label}</p>
                <p className="text-xs text-gray-400 truncate">{sc.desc}</p>
              </div>
              <ArrowRight size={14} className="text-gray-300 group-hover:text-primary flex-shrink-0"/>
            </Link>
          );
        })}
      </div>

      {[
        {title:'General',fields:[['Site Name','siteName'],['Tagline (EN)','tagline.en'],['Tagline (HI)','tagline.hi'],['Logo URL','logo'],['Favicon URL','favicon'],['Razorpay Key ID (public)','razorpayKeyId']]},
        {title:'Contact',fields:[['Phone','phone'],['WhatsApp Number','whatsappNumber'],['Email','email'],['Address','address']]},
        {title:'Social Links',fields:[['Instagram URL','socialLinks.instagram'],['Facebook URL','socialLinks.facebook'],['YouTube URL','socialLinks.youtube'],['Twitter / X URL','socialLinks.twitter']]},
        {title:'SEO Defaults',fields:[['Default Title','seo.defaultTitle'],['Default Description','seo.defaultDescription'],['OG Image URL','seo.ogImage']]},
      ].map(section=>(
        <div key={section.title} className="bg-white rounded-2xl border border-orange-100 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-4">{section.title}</h2>
          <div className="grid sm:grid-cols-2 gap-4">{section.fields.map(([label,path])=>renderField(label,path))}</div>
        </div>
      ))}

      <div className="bg-white rounded-2xl border border-orange-100 p-6 shadow-sm space-y-4">
        <h2 className="font-semibold text-gray-800">Localization &amp; Mode</h2>
        <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={s.enableHindi||false} onChange={e=>f('enableHindi',e.target.checked)} className="rounded w-4 h-4"/><div><p className="text-sm font-medium text-gray-800">Enable Hindi Language</p><p className="text-xs text-gray-400">Shows language switcher in navbar</p></div></label>
        <label className="flex items-center gap-3 cursor-pointer"><input type="checkbox" checked={s.maintenanceMode||false} onChange={e=>f('maintenanceMode',e.target.checked)} className="rounded w-4 h-4"/><div><p className="text-sm font-medium text-gray-800">Maintenance Mode</p><p className="text-xs text-gray-400">Flag stored in site settings for temporary maintenance</p></div></label>
      </div>

      <div className="bg-white rounded-2xl border border-orange-100 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-semibold text-gray-800">Email (SMTP) Config</h2>
          <p className="text-xs text-gray-400 mt-0.5">Optional fallback SMTP credentials. Leave Password blank to keep the existing saved password.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {renderField('SMTP Host', 'smtpConfig.host', 'text', 'smtp.gmail.com')}
          {renderField('SMTP Port', 'smtpConfig.port', 'number', '587')}
          {renderField('SMTP User', 'smtpConfig.user', 'text', 'you@gmail.com')}
          {renderField('SMTP Password', 'smtpConfig.pass', 'password', 'Leave blank to keep saved')}
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-2xl text-sm font-bold shadow-orange hover:bg-primary-dark disabled:opacity-60"><Save size={15}/>{saving?'Saving…':'Save All'}</button>
      </div>
    </div>
  );
}
