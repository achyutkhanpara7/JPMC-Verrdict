import { useState } from 'react';
import type { Page, ViewState } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { OverviewPage } from './pages/overview/OverviewPage';
import { AssetIntelligencePage } from './pages/assets/AssetIntelligencePage';
import { ChangeAssurancePage } from './pages/change/ChangeAssurancePage';
import { LifecyclePage } from './pages/lifecycle/LifecyclePage';
import { TrendAnalysisPage } from './pages/trend/TrendAnalysisPage';
import { DemoStateSwitcher } from './components/DemoStateSwitcher';
import { LoginPage } from './pages/auth/LoginPage';
import { getParam, writeParams } from './lib/url';

const AUTH_KEY = 'vd-auth';

function App() {
  const [authed, setAuthed] = useState<boolean>(() => {
    try { return localStorage.getItem(AUTH_KEY) === '1'; } catch { return false; }
  });
  const [page, setPage] = useState<Page>(() => {
    const p = getParam('p');
    return p === 'assets' || p === 'change' || p === 'lifecycle' || p === 'trend' ? p : 'overview';
  });
  const [collapsed, setCollapsed] = useState(false);
  const [view, setView] = useState<ViewState>('normal');
  // Bumped on every navigation so keyed sub-pages re-init from the URL even
  // when the target page is already active (e.g. Lifecycle sub-nav).
  const [navVersion, setNavVersion] = useState(0);

  const retry = () => {
    setView('loading');
    setTimeout(() => setView('normal'), 900);
  };

  // Navigating via the sidebar resets any deep-linked tab / filter params so
  // a fresh page always opens clean. `opts.ltab` targets a lifecycle sub-tab.
  function navigate(next: Page, opts?: { ltab?: string }) {
    writeParams({
      p: next === 'overview' ? null : next,
      tab: null,
      ltab: opts?.ltab ?? null,
      asset: null,
      affected: null,
      q: null,
      stype: null,
      sev: null,
      vendor: null,
      loc: null,
    });
    setPage(next);
    setNavVersion((v) => v + 1);
  }

  function signIn(remember: boolean) {
    try { if (remember) localStorage.setItem(AUTH_KEY, '1'); } catch { /* storage unavailable */ }
    setAuthed(true);
  }
  function signOut() {
    try { localStorage.removeItem(AUTH_KEY); } catch { /* storage unavailable */ }
    setAuthed(false);
  }

  if (!authed) return <LoginPage onSignIn={signIn} />;

  return (
    <div className="vd-app-shell" style={{ display: 'flex', height: '100vh', width: '100%', overflow: 'hidden', fontSize: 15 }}>
      <a href="#vd-main" className="vd-skip-link">Skip to main content</a>
      <Sidebar page={page} collapsed={collapsed} onNavigate={navigate} onToggleCollapse={() => setCollapsed((c) => !c)} />

      <div style={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Header page={page} onSignOut={signOut} />

        <main id="vd-main" tabIndex={-1} className="vd-scroll" style={{ flex: '1 1 auto', overflowY: 'auto', padding: '22px 24px 30px', position: 'relative', background: 'transparent', outline: 'none' }}>
          {page === 'overview' ? (
            <OverviewPage view={view} onRetry={retry} />
          ) : page === 'assets' ? (
            <AssetIntelligencePage view={view} onRetry={retry} />
          ) : page === 'lifecycle' ? (
            <LifecyclePage key={navVersion} />
          ) : page === 'trend' ? (
            <TrendAnalysisPage />
          ) : (
            <ChangeAssurancePage />
          )}
        </main>
      </div>

      <DemoStateSwitcher view={view} onViewChange={setView} />
    </div>
  );
}

export default App;
