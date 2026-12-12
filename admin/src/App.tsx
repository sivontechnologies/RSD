import { useCallback, useEffect, useState } from 'react';
import {
  RAWAT_STUDIO_BRAND,
  type AgreementMetrics,
  type AgreementRecord,
} from '@rawat-studio/shared';
import { AdminHeader } from './components/AdminHeader';
import { AdminLoginView } from './components/AdminLoginView';
import {
  AgreementsTable,
  type StatusFilter,
  type TypeFilter,
} from './components/AgreementsTable';
import { AmbientStudioBackground } from './components/AmbientStudioBackground';
import { ConfirmLogoutModal } from './components/ConfirmLogoutModal';
import { CustomStudioCursor } from './components/CustomStudioCursor';
import { MetricsBar } from './components/MetricsBar';
import { NewAgreementDrawer } from './components/NewAgreementDrawer';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { StudioHeroBanner } from './components/StudioHeroBanner';
import { StudioSplashLoader } from './components/StudioLoader';
import {
  ToastContainer,
  type ToastMessage,
} from './components/ToastContainer';
import {
  clearStoredAdminToken,
  deletePendingAgreementApi,
  fetchDashboardAgreements,
  getStoredAdminToken,
} from './services/adminApi';

export function App() {
  const [authenticated, setAuthenticated] = useState<boolean>(() =>
    Boolean(getStoredAdminToken())
  );
  const [agreements, setAgreements] = useState<AgreementRecord[]>([]);
  const [metrics, setMetrics] = useState<AgreementMetrics>({
    total: 0,
    pending: 0,
    signed: 0,
    clientCount: 0,
    contractorCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [previewAgreement, setPreviewAgreement] =
    useState<AgreementRecord | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [bootStage, setBootStage] = useState<'loading' | 'fading' | 'done'>(
    'loading'
  );

  useEffect(() => {
    document.documentElement.classList.add('dark');
    if (window.location.pathname === '/') {
      window.history.replaceState(null, '', '/admin');
    }

    const fadeTimer = setTimeout(() => setBootStage('fading'), 1050);
    const doneTimer = setTimeout(() => setBootStage('done'), 1550);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const pushToast = useCallback(
    (text: string, tone: 'success' | 'error' = 'success') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  const loadDashboard = useCallback(async () => {
    if (!authenticated) return;
    setLoading(true);
    try {
      const data = await fetchDashboardAgreements({
        status: statusFilter,
        type: typeFilter,
        search,
      });
      setAgreements(data.agreements);
      setMetrics(data.metrics);
    } catch (err) {
      if (!getStoredAdminToken()) {
        setAuthenticated(false);
      } else {
        pushToast(
          err instanceof Error ? err.message : 'Unable to load agreements',
          'error'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [authenticated, statusFilter, typeFilter, search, pushToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDashboard();
    }, 120);
    return () => clearTimeout(timer);
  }, [loadDashboard]);

  async function handleCopyLink(url: string, clientName: string) {
    try {
      await navigator.clipboard.writeText(url);
      pushToast(`Signing link copied for ${clientName}`);
    } catch {
      pushToast('Unable to access clipboard', 'error');
    }
  }

  async function handleDeletePending(agreement: AgreementRecord) {
    const confirmed = window.confirm(
      `Revoke pending signing link for ${agreement.clientName}?`
    );
    if (!confirmed) return;

    try {
      await deletePendingAgreementApi(agreement.id);
      pushToast(`Revoked pending link for ${agreement.clientName}`);
      void loadDashboard();
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Could not delete record',
        'error'
      );
    }
  }

  function handleConfirmLogout() {
    setLogoutModalOpen(false);
    clearStoredAdminToken();
    setAuthenticated(false);
  }

  if (!authenticated) {
    return (
      <>
        <CustomStudioCursor />
        {bootStage !== 'done' && (
          <StudioSplashLoader
            fadingOut={bootStage === 'fading'}
            subtitle="Loading Studio Security Console"
          />
        )}
        <AdminLoginView
          onSuccess={() => {
            setAuthenticated(true);
            pushToast(`Welcome to ${RAWAT_STUDIO_BRAND.name}`);
          }}
        />
      </>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col text-slate-100">
      {!previewAgreement && <CustomStudioCursor />}
      {bootStage !== 'done' && (
        <StudioSplashLoader
          fadingOut={bootStage === 'fading'}
          subtitle="Initializing Studio Workspace"
        />
      )}
      <AmbientStudioBackground />

      <AdminHeader
        onNewAgreement={() => setDrawerOpen(true)}
        onLogout={() => setLogoutModalOpen(true)}
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 space-y-6 px-5 py-7 sm:px-8">
        <StudioHeroBanner
          metrics={metrics}
          onNewAgreement={() => setDrawerOpen(true)}
        />

        <MetricsBar
          metrics={metrics}
          activeFilter={statusFilter}
          onSelectFilter={setStatusFilter}
        />

        <AgreementsTable
          agreements={agreements}
          loading={loading}
          search={search}
          statusFilter={statusFilter}
          typeFilter={typeFilter}
          onSearchChange={setSearch}
          onStatusFilterChange={setStatusFilter}
          onTypeFilterChange={setTypeFilter}
          onCopyLink={handleCopyLink}
          onPreviewPdf={setPreviewAgreement}
          onDeletePending={handleDeletePending}
          onCreateFirst={() => setDrawerOpen(true)}
        />
      </main>

      <footer className="relative z-10 border-t border-white/[0.07] bg-[#0D121B]/65 backdrop-blur-md py-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 text-xs text-slate-400 sm:flex-row sm:px-8">
          <span>
            {RAWAT_STUDIO_BRAND.name} • Interior Design & Architectural Consultancy
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] tracking-wide text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C5A059]" />
            <span>
              Crafted & Powered by{' '}
              <strong className="font-semibold text-[#E5C17B]">
                Sivon Technologies
              </strong>
            </span>
          </span>
        </div>
      </footer>

      <NewAgreementDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreated={(record) => {
          pushToast(`Contract link ready for ${record.clientName}`);
          void loadDashboard();
        }}
        onCopyLink={handleCopyLink}
      />

      <PdfPreviewModal
        agreement={previewAgreement}
        onClose={() => setPreviewAgreement(null)}
      />

      <ConfirmLogoutModal
        open={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
