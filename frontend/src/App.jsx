import { useCallback, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from './api/client.js';
import { AuthView } from './components/AuthView.jsx';
import { StatsBar } from './components/StatsBar.jsx';
import { KanbanBoard } from './components/KanbanBoard.jsx';
import { AtsAnalyzer } from './components/AtsAnalyzer.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(Boolean(getStoredToken()));
  const [tab, setTab] = useState('pipeline');
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const loadWorkspace = useCallback(async () => {
    try {
      const [appsRes, statsRes] = await Promise.all([api.listApplications(), api.getStats()]);
      setApplications(appsRes.applications || []);
      setStats(statsRes);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (!getStoredToken()) return;
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setStoredToken(''))
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (user) {
      loadWorkspace();
    }
  }, [user, loadWorkspace]);

  async function handleCreate(payload) {
    await api.createApplication(payload);
    await loadWorkspace();
  }

  async function handleUpdate(id, payload) {
    await api.updateApplication(id, payload);
    await loadWorkspace();
  }

  async function handleDelete(id) {
    await api.deleteApplication(id);
    await loadWorkspace();
  }

  function handleLogout() {
    setStoredToken('');
    setUser(null);
    setApplications([]);
    setStats(null);
  }

  if (checkingAuth) {
    return <div className="loading-screen">Loading HireTrack...</div>;
  }

  if (!user) {
    return <AuthView onAuthenticated={setUser} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-row">
          <span className="logo-badge">H</span>
          <div>
            <strong>HireTrack</strong>
            <span className="muted-sm">Welcome, {user.name}</span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Main sections">
          <button
            type="button"
            className={tab === 'pipeline' ? 'active' : ''}
            onClick={() => setTab('pipeline')}
          >
            Kanban Pipeline
          </button>
          <button
            type="button"
            className={tab === 'ats' ? 'active' : ''}
            onClick={() => setTab('ats')}
          >
            ATS Resume Matcher
          </button>
        </nav>

        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Sign Out
        </button>
      </header>

      <main className="main-wrap">
        {error && <p className="error-banner">{error}</p>}
        <StatsBar stats={stats} />
        {tab === 'pipeline' ? (
          <KanbanBoard
            applications={applications}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        ) : (
          <AtsAnalyzer />
        )}
      </main>
    </div>
  );
}
