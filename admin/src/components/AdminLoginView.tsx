import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  Mail,
  Ruler,
  ShieldCheck,
} from 'lucide-react';
import { RAWAT_STUDIO_BRAND } from '@rawat-studio/shared';
import { loginAdminApi } from '../services/adminApi';
import { AmbientStudioBackground } from './AmbientStudioBackground';
import { ArchitecturalBlueprintArt } from './ArchitecturalBlueprintArt';

interface AdminLoginViewProps {
  onSuccess: () => void;
}

export function AdminLoginView({ onSuccess }: AdminLoginViewProps) {
  const [mode, setMode] = useState<'pin' | 'credentials'>('pin');
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await loginAdminApi(
        mode === 'pin'
          ? { mode: 'pin', pin }
          : { mode: 'credentials', email, password }
      );
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative grid h-dvh max-h-dvh w-screen grid-cols-1 overflow-hidden lg:grid-cols-12">
      {/* Ambient Moving Dark Canvas Background */}
      <AmbientStudioBackground />

      {/* =====================================================================
          LEFT PANEL: SPLIT-SCREEN LIVE ANIMATED ARCHITECTURAL MAP SHOWCASE
          ===================================================================== */}
      <div className="relative z-10 hidden h-full flex-col justify-between overflow-hidden border-r border-white/10 bg-[#080C14]/85 px-10 py-8 xl:px-14 xl:py-10 text-[#FAF8F5] backdrop-blur-xs lg:flex lg:col-span-7">
        {/* Continuously Panning CAD Blueprint Grid */}
        <div
          className="animate-grid-pan pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(197, 160, 89, 0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(197, 160, 89, 0.075) 1px, transparent 1px)',
          }}
        />

        {/* Orbiting Ambient Gold & Cyan Architectural Orbs */}
        <div
          className="animate-orb-a pointer-events-none absolute -top-24 -left-20 h-96 w-96 rounded-full blur-[100px]"
          style={{
            background:
              'radial-gradient(circle, rgba(197, 160, 89, 0.26) 0%, transparent 70%)',
          }}
        />
        <div
          className="animate-orb-b pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(52, 211, 153, 0.12) 0%, rgba(197, 160, 89, 0.14) 50%, transparent 72%)',
          }}
        />

        {/* Top Studio Crest */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5A059] to-[#9A7836] font-display text-xs font-extrabold tracking-wider text-[#0A0E16] shadow-md">
              {RAWAT_STUDIO_BRAND.monogram}
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-wide text-white">
                {RAWAT_STUDIO_BRAND.name}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#E5C17B]">
                Interior Design • Architectural Planning
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/35 bg-[#131A26]/90 px-3 py-1 font-mono text-[10px] tracking-widest text-[#E5C17B]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE SPATIAL CAD
          </span>
        </div>

        {/* Center Continuously Animated Floor-Plan Map Showcase */}
        <div className="relative z-10 my-auto py-3">
          <div className="animate-float-gentle rounded-2xl border border-[#C5A059]/30 bg-[#101622]/85 p-4 xl:p-5 backdrop-blur-md shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)]">
            <div className="mb-2 flex items-center justify-between border-b border-[#C5A059]/20 pb-2 font-mono text-[10px] text-[#C5A059]">
              <span>SHEET 01 — INTERIOR & ARCHITECTURAL LAYOUT</span>
              <span>SCALE 1:100 • ELEV +3.45M</span>
            </div>
            <ArchitecturalBlueprintArt className="w-full h-auto max-h-[225px] xl:max-h-[250px]" />
          </div>

          <h2 className="mt-5 font-display text-2xl font-bold leading-snug text-white xl:text-3xl">
            Architectural Precision Meets{' '}
            <span className="bg-gradient-to-r from-[#E5C17B] to-[#C5A059] bg-clip-text text-transparent">
              Signature Interiors.
            </span>
          </h2>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-400 xl:text-sm">
            Issue instant digital client agreements for bespoke interiors,
            floor layouts, and 3D architectural visualizations with locked
            audit PDF archiving.
          </p>
        </div>

        {/* Bottom Compact Pillars */}
        <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2.5">
            <Compass className="h-4 w-4 text-[#C5A059] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-white">Spatial Layouts</p>
              <p className="text-[11px] text-slate-400">2D & 3D elevations</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-[#C5A059] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-white">Luxury Interiors</p>
              <p className="text-[11px] text-slate-400">Bespoke spaces</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Ruler className="h-4 w-4 text-[#C5A059] shrink-0" />
            <div>
              <p className="text-xs font-semibold text-white">Sealed Audit PDF</p>
              <p className="text-[11px] text-slate-400">Zero-OTP signing</p>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          RIGHT PANEL: SLEEK DARK GLASSMORPHIC LOGIN FORM (NO SCROLL)
          ===================================================================== */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 sm:px-10 lg:col-span-5">
        <div className="animate-scale-reveal relative w-full max-w-[400px]">
          <div className="pointer-events-none absolute -inset-0.5 rounded-3xl bg-gradient-to-b from-[#C5A059]/35 via-transparent to-[#C5A059]/15 opacity-75 blur-xs" />

          <div className="relative overflow-hidden rounded-3xl border border-white/[0.12] bg-[#111722]/85 p-7 sm:p-8 backdrop-blur-2xl shadow-[0_24px_70px_-15px_rgba(0,0,0,0.55)]">
            <div className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />

            <div className="text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C5A059] to-[#9A7836] font-display text-xs font-extrabold tracking-wider text-[#0A0E17] shadow-md">
                {RAWAT_STUDIO_BRAND.monogram}
              </div>
              <h1 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                {RAWAT_STUDIO_BRAND.name}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                Sign in to your Studio Agreement Console
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="relative mt-6 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-[#0B0F17]/80 p-1">
              <div
                className={`pointer-events-none absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg bg-[#1C2536] shadow-sm transition-transform duration-300 ease-out ${
                  mode === 'pin' ? 'translate-x-1' : 'translate-x-[calc(100%+4px)]'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setMode('pin');
                  setError(null);
                }}
                className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'pin'
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Studio PIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('credentials');
                  setError(null);
                }}
                className={`relative z-10 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'credentials'
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Email & Password
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'pin' ? (
                <div className="animate-fade-up">
                  <label
                    htmlFor="studio-pin"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Access PIN
                  </label>
                  <div className="relative flex items-center">
                    <div className="pointer-events-none absolute left-3.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#C5A059]/15 text-[#E5C17B]">
                      <KeyRound className="h-4 w-4" />
                    </div>
                    <input
                      id="studio-pin"
                      type={showSecret ? 'text' : 'password'}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="Enter Studio PIN"
                      autoFocus
                      required
                      className="w-full rounded-xl border border-white/10 bg-[#0B0F17]/80 py-3.5 pl-14 pr-11 text-base font-semibold tracking-[0.22em] text-white placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 focus:border-[#C5A059] focus:ring-4 focus:ring-[#C5A059]/15 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      className="absolute right-3.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showSecret ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="animate-fade-up space-y-3">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="mb-1 block text-xs font-medium text-slate-300"
                    >
                      Studio Email
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#C5A059]" />
                      <input
                        id="admin-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@rawatstudio.com"
                        required
                        className="w-full rounded-xl border border-white/10 bg-[#0B0F17]/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#C5A059] focus:ring-4 focus:ring-[#C5A059]/15 focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="mb-1 block text-xs font-medium text-slate-300"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <KeyRound className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#C5A059]" />
                      <input
                        id="admin-password"
                        type={showSecret ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        required
                        className="w-full rounded-xl border border-white/10 bg-[#0B0F17]/80 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-[#C5A059] focus:ring-4 focus:ring-[#C5A059]/15 focus:outline-none transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSecret((v) => !v)}
                        className="absolute right-3.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                        tabIndex={-1}
                      >
                        {showSecret ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="animate-scale-reveal rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-shimmer group flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#D4B06A] to-[#B89249] px-5 py-3.5 text-sm font-bold tracking-wide text-[#0A0E17] shadow-[0_10px_25px_-8px_rgba(197,160,89,0.55)] transition-all hover:brightness-105 active:scale-[0.99] disabled:opacity-75 cursor-pointer"
              >
                {loading && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0A0E17]/30 border-t-[#0A0E17]" />
                )}
                <span>
                  {loading ? 'Unlocking Studio...' : 'Unlock Studio Workspace'}
                </span>
                {!loading && (
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                )}
              </button>
            </form>

            <div className="mt-5 flex flex-col items-center justify-center gap-1.5 border-t border-white/[0.07] pt-3.5 text-[11px] text-slate-500">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Protected Console • Zero-OTP Client Signing</span>
              </div>
              <span className="text-[10px] tracking-[0.14em] uppercase text-slate-500/90">
                Powered by{' '}
                <strong className="font-semibold text-[#E5C17B]/90">
                  Sivon Technologies
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
