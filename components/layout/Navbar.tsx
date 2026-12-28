'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useUIStore } from '../../store/uiStore';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../lib/i18n';
import { ShoppingCart, Menu, X, ChevronDown, Search, User, Sun, Moon } from 'lucide-react';
import { homepageSettingsAPI } from '../../lib/api';

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { lang, setLang, theme, toggleTheme, setShowAppointmentPopup, mobileMenuOpen, setMobileMenuOpen, setShowCartDrawer } = useUIStore();
  const isDark = theme === 'dark';
  const totalItems = useCartStore(s => s.totalItems);
  const { user, logout, isAdmin } = useAuthStore();
  const cartCount = mounted ? totalItems() : 0;
  const currentUser = mounted ? user : null;
  const { t } = useTranslation();
  useEffect(() => { setMounted(true); }, []);
  const [brand, setBrand] = useState({ name: 'Vastu Arya', subtitle: 'IVAF Certified', phone: '+91-7000343804' });
  // Read the locally-persisted avatar (uploaded via /account/profile).
  // Kept per-tab in localStorage under vastu_avatar_<email>. Nothing
  // sensitive lives here — it's a client-side convenience mirror.
  const [avatar, setAvatar] = useState<string | null>(null);
  useEffect(() => {
    if (!user?.email) { setAvatar(null); return; }
    try { setAvatar(localStorage.getItem(`vastu_avatar_${user.email}`)); } catch { setAvatar(null); }
  }, [user?.email]);

  const NAV_LINKS = [
    { href: '/', label: t('nav.home') },
    { href: '/vastu-store', label: t('nav.vastuStore') },
    { href: '/services', label: t('nav.services') },
    { href: '/vastu-feed', label: t('nav.vastuFeed') },
    { href: '/vastu-ai', label: t('nav.vastuAI') },
    { href: '/blog', label: t('nav.blog') },
    { href: '/about', label: t('nav.about') },
    { href: '/contact', label: t('nav.contact') },
  ];

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    homepageSettingsAPI.get().then((r: any) => {
      const d = r?.data?.data;
      if (d) setBrand({ name: d.brandName || 'Vastu Arya', subtitle: d.brandSubtitle || 'IVAF Certified', phone: d.contactPhone || d.contactNumber || '+91-7000343804' });
    }).catch(() => {});
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSearchOpen(false); setMobileMenuOpen(false); } };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [setMobileMenuOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) { window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`; setSearchOpen(false); setSearchQuery(''); }
  };

  return (
    <>
      <div className="text-white text-xs py-1.5 px-4 flex items-center justify-between" style={{ background: '#21150C' }}>
        <div className="flex items-center gap-4">
          <a href={`tel:${brand.phone}`} className="hover:text-amber-300 transition-colors" style={{ color: '#E5C168' }}>{brand.phone}</a>
          <span className="hidden sm:block text-xs font-accent" style={{ color: '#C99B2E' }}>IVAF Certified • New Delhi Recognized</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-stone-400 text-xs">{t('nav.lang')}:</span>
            {(['en', 'hi'] as const).map(l => (
              <button key={l} onClick={() => setLang(l)} className="px-2 py-0.5 rounded text-xs font-medium transition-colors" style={lang === l ? { background: '#C99B2E', color: '#21150C' } : { color: '#C2B6A6' }}>
                {l === 'en' ? 'EN' : 'हि'}
              </button>
            ))}
          </div>
          <span className="h-3.5 w-px bg-amber-200/25" aria-hidden="true" />
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-all hover:opacity-90"
            style={
              isDark
                ? { background: '#E2B956', color: '#21150C' }
                : { background: 'rgba(201,155,46,0.18)', color: '#E5C168', border: '1px solid rgba(201,155,46,0.38)' }
            }
            aria-label={isDark ? 'Switch to light mode' : 'Switch to night mode'}
            data-testid="topbar-theme-toggle-btn"
          >
            {isDark ? <Sun size={12} /> : <Moon size={12} />}
            <span>{isDark ? 'Light' : 'Night'}</span>
          </button>
        </div>
      </div>

      <nav
        className="sticky top-0 z-50 transition-all duration-300"
        style={{
          background: isDark
            ? (scrolled ? 'rgba(20,14,10,0.96)' : 'rgba(20,14,10,0.88)')
            : (scrolled ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.95)'),
          backdropFilter: 'blur(16px)',
          borderBottom: isDark
            ? '1px solid rgba(226,185,86,0.18)'
            : '1px solid rgba(212,160,23,0.12)',
          boxShadow: scrolled
            ? (isDark ? '0 4px 24px rgba(0,0,0,0.5)' : '0 2px 20px rgba(0,0,0,0.08)')
            : 'none',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-3">
            <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
              <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 transition-transform group-hover:scale-105" style={{ border: `2px solid ${isDark ? 'rgba(226,185,86,0.5)' : 'rgba(212,160,23,0.35)'}`, boxShadow: '0 0 12px rgba(212,160,23,0.15)' }}>
                <img src="/logo.jpg" alt="Vastu Arya" width={44} height={44} decoding="async" className="w-full h-full object-cover" />
              </div>
              <div className="hidden sm:block">
                <div className="font-display font-bold leading-none" style={{ fontSize: `${brand.subtitle === 'IVAF Certified' ? 18 : 16}px`, color: isDark ? '#F6EEE1' : '#24170E' }}>{brand.name}</div>
                <div className="text-xs font-accent" style={{ color: isDark ? '#E2B956' : '#C99B2E' }}>{brand.subtitle}</div>
              </div>
            </Link>

            <div className="hidden xl:flex items-center gap-0.5 flex-1 justify-center">
              {NAV_LINKS.map(link => (
                <Link key={link.href} href={link.href} className="px-2.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap hover:text-primary hover:bg-orange-50" style={{ color: isDark ? '#DFD0BC' : '#573E2B' }}>
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all hover:scale-[1.03]"
                style={
                  isDark
                    ? { background: 'rgba(226,185,86,0.18)', color: '#F2D37A', border: '1px solid rgba(226,185,86,0.45)' }
                    : { background: 'rgba(201,155,46,0.12)', color: '#573E2B', border: '1px solid rgba(201,155,46,0.38)' }
                }
                aria-label={isDark ? 'Switch to light mode' : 'Switch to night mode'}
                title={isDark ? 'Switch to Day Mode' : 'Switch to Night Mode'}
                data-testid="theme-toggle-btn"
              >
                {isDark
                  ? <Sun size={15} style={{ color: '#F2D37A' }} />
                  : <Moon size={15} style={{ color: '#C4511D' }} />}
                <span className="hidden md:inline whitespace-nowrap">{isDark ? 'Light' : 'Night'}</span>
              </button>
              <button onClick={() => { setSearchOpen(!searchOpen); setMobileMenuOpen(false); }} className="p-2 rounded-lg hover:bg-orange-50 transition-colors" aria-label={t('nav.search')}><Search size={18} style={{ color: isDark ? '#DFD0BC' : '#573E2B' }} /></button>
              <button onClick={() => setShowCartDrawer(true)} className="relative p-2 rounded-lg hover:bg-orange-50 transition-colors" aria-label={t('nav.cart')}>
                <ShoppingCart size={18} style={{ color: isDark ? '#DFD0BC' : '#573E2B' }} />
                {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ background: '#C4511D' }}>{cartCount}</span>}
              </button>
              <button onClick={() => setShowAppointmentPopup(true)} className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-95" style={{ background: 'linear-gradient(135deg,#C4511D,#A63F12)', boxShadow: '0 2px 12px rgba(196,81,29,0.28)' }}>
                {t('nav.bookNow')}
              </button>
              {currentUser ? (
                <div className="relative group" data-testid="account-dropdown">
                  <button className="flex items-center gap-1 p-1" data-testid="account-avatar-btn" aria-label="Account menu">
                    {avatar ? (
                      <img src={avatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-orange-200" />
                    ) : (
                      <span className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: 'linear-gradient(135deg,#C99B2E,#C4511D)' }}>{currentUser.name?.[0]?.toUpperCase()}</span>
                    )}
                    <ChevronDown size={12} style={{ color: isDark ? '#DFD0BC' : '#573E2B' }} />
                  </button>
                  <div className="absolute right-0 top-full pt-2 w-64 opacity-0 invisible group-hover:opacity-100 group-hover:visible focus-within:opacity-100 focus-within:visible transition-all z-50">
                    <div className="bg-white rounded-2xl shadow-xl py-2" style={{ border: `1px solid ${isDark ? 'rgba(226,185,86,0.28)' : 'rgba(212,160,23,0.15)'}` }}>
                      <div className="px-4 py-2 border-b border-orange-50">
                        <p className="text-xs text-gray-400">Signed in as</p>
                        <p className="text-sm font-semibold text-text-dark truncate">{currentUser.name}</p>
                        <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
                      </div>
                      {isAdmin() && <Link href="/admin" data-testid="nav-admin" className="block px-4 py-2 text-sm font-semibold hover:bg-orange-50 transition-colors" style={{ color: isDark ? '#E2B956' : '#C4511D' }}>{t('nav.adminPanel')}</Link>}
                      <Link href="/account"          data-testid="nav-account-overview" className="block px-4 py-2 text-sm hover:bg-orange-50 transition-colors text-text-mid">Overview</Link>
                      <Link href="/account/bookings" data-testid="nav-account-bookings" className="block px-4 py-2 text-sm hover:bg-orange-50 transition-colors text-text-mid">My Bookings</Link>
                      <Link href="/account/orders"   data-testid="nav-account-orders"   className="block px-4 py-2 text-sm hover:bg-orange-50 transition-colors text-text-mid">My Orders</Link>
                      <Link href="/account/payments" data-testid="nav-account-payments" className="block px-4 py-2 text-sm hover:bg-orange-50 transition-colors text-text-mid">My Payments</Link>
                      <Link href="/account/invoices" data-testid="nav-account-invoices" className="block px-4 py-2 text-sm hover:bg-orange-50 transition-colors text-text-mid">Invoices</Link>
                      <Link href="/account/profile"  data-testid="nav-account-profile"  className="block px-4 py-2 text-sm hover:bg-orange-50 transition-colors text-text-mid">Profile</Link>
                      <button onClick={logout} data-testid="nav-logout" className="block w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors border-t border-orange-50 mt-1">{t('nav.logout')}</button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  data-testid="nav-login-btn"
                  aria-label="Login"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-orange-50 transition-colors"
                  style={{ color: isDark ? '#F6EEE1' : '#573E2B', border: `1px solid ${isDark ? 'rgba(226,185,86,0.4)' : 'rgba(212,160,23,0.35)'}` }}
                >
                  <User size={14} />
                  <span className="hidden xs:inline sm:inline">{t('nav.login')}</span>
                </Link>
              )}
              <button onClick={() => { setMobileMenuOpen(!mobileMenuOpen); setSearchOpen(false); }} className="xl:hidden p-2 rounded-lg hover:bg-orange-50 transition-colors" aria-label="Menu">
                {mobileMenuOpen ? <X size={20} style={{ color: isDark ? '#DFD0BC' : '#573E2B' }} /> : <Menu size={20} style={{ color: isDark ? '#DFD0BC' : '#573E2B' }} />}
              </button>
            </div>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-orange-100 px-4 py-3" style={{ background: isDark ? 'rgba(20,14,10,0.98)' : 'rgba(255,255,255,0.98)' }}>
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
              <input autoFocus type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={t('nav.searchPlaceholder')} className="flex-1 px-4 py-2.5 text-sm border border-orange-200 rounded-xl focus:outline-none focus:border-primary" />
              <button type="submit" className="px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold">{t('nav.search')}</button>
            </form>
          </div>
        )}

        {mobileMenuOpen && (
          <div className="xl:hidden border-t bg-white px-4 py-4 space-y-1" style={{ borderColor: 'rgba(212,160,23,0.1)' }}>
            <form onSubmit={handleSearch} className="flex gap-2 mb-3">
              <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={t('nav.searchPlaceholder')} className="flex-1 px-3 py-2 text-sm border border-orange-200 rounded-xl focus:outline-none focus:border-primary" />
              <button type="submit" className="px-3 py-2 bg-primary text-white rounded-xl text-sm"><Search size={14} /></button>
            </form>
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 text-sm font-medium rounded-xl transition-colors hover:text-primary hover:bg-orange-50 text-text-mid">
                {link.label}
              </Link>
            ))}
            {currentUser && (
              <div className="pt-2 mt-2 border-t border-orange-100">
                <p className="px-4 pt-2 pb-1 text-xs uppercase tracking-wider text-gray-400">My Account</p>
                {[
                  { href: '/account',          label: 'Overview',    testid: 'mnav-account-overview' },
                  { href: '/account/bookings', label: 'My Bookings', testid: 'mnav-account-bookings' },
                  { href: '/account/orders',   label: 'My Orders',   testid: 'mnav-account-orders'   },
                  { href: '/account/payments', label: 'My Payments', testid: 'mnav-account-payments' },
                  { href: '/account/invoices', label: 'Invoices',    testid: 'mnav-account-invoices' },
                  { href: '/account/profile',  label: 'Profile',     testid: 'mnav-account-profile'  },
                ].map(item => (
                  <Link key={item.href} href={item.href} data-testid={item.testid} onClick={() => setMobileMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm font-medium rounded-xl hover:text-primary hover:bg-orange-50 text-text-mid">
                    {item.label}
                  </Link>
                ))}
                <button onClick={() => { logout(); setMobileMenuOpen(false); }} data-testid="mnav-logout"
                  className="block w-full text-left px-4 py-2.5 text-sm font-medium rounded-xl text-red-500 hover:bg-red-50 mt-1">
                  {t('nav.logout')}
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              data-testid="mnav-theme-toggle-btn"
              className="w-full flex items-center justify-between px-4 py-3 mt-1 text-sm font-medium rounded-xl transition-colors"
              style={
                isDark
                  ? { background: 'rgba(226,185,86,0.14)', color: '#F2D37A', border: '1px solid rgba(226,185,86,0.32)' }
                  : { background: 'rgba(201,155,46,0.10)', color: '#573E2B', border: '1px solid rgba(201,155,46,0.28)' }
              }
            >
              <span className="flex items-center gap-2">
                {isDark ? <Sun size={16} /> : <Moon size={16} style={{ color: '#C4511D' }} />}
                {isDark ? 'Switch to Light Mode' : 'Switch to Night Mode'}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: isDark ? '#E2B956' : '#21150C', color: isDark ? '#21150C' : '#E5C168' }}>
                {isDark ? 'ON' : 'OFF'}
              </span>
            </button>
            <button onClick={() => { setShowAppointmentPopup(true); setMobileMenuOpen(false); }} className="w-full mt-2 py-3 rounded-xl font-semibold text-sm text-white" style={{ background: 'linear-gradient(135deg,#C4511D,#A63F12)' }}>
              {t('nav.bookNow')}
            </button>
          </div>
        )}
      </nav>
    </>
  );
}
