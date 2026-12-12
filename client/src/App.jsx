import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import IncidentForm from './components/IncidentForm.jsx';
import IncidentList from './components/IncidentList.jsx';

const STATUSES = ['open', 'investigating', 'resolved'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];

function Mark({ small = false }) {
  return (
    <span className={`brand-mark${small ? ' brand-mark-small' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M5 22.5 12.5 15l4.8 4.8L27 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20 10h7v7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ open: 0, investigating: 0, resolved: 0 });
  const [filters, setFilters] = useState({ search: '', status: '', severity: '' });
  const [sort, setSort] = useState('newest');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connection, setConnection] = useState('connecting');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    try {
      const [list, counts] = await Promise.all([api.list(filters), api.stats()]);
      setIncidents(list);
      setStats(counts);
      setError('');
      setConnection('online');
    } catch (err) {
      setError(err.message);
      setConnection('offline');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const visibleIncidents = useMemo(() => {
    const severityRank = { critical: 0, high: 1, medium: 2, low: 3 };
    return [...incidents].sort((a, b) => {
      if (sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sort === 'severity') return severityRank[a.severity] - severityRank[b.severity];
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [incidents, sort]);

  async function run(action, successMessage) {
    try {
      await action();
      await load();
      setNotice(successMessage);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function save(values) {
    const ok = await run(
      () => (editing ? api.update(editing._id, values) : api.create(values)),
      editing ? 'Incident details updated.' : 'Incident reported successfully.'
    );
    if (ok) {
      setEditing(null);
      setFormOpen(false);
    }
    return ok;
  }

  async function changeStatus(id, status) {
    setBusyId(id);
    await run(() => api.setStatus(id, status), `Incident moved to ${status}.`);
    setBusyId('');
  }

  async function deleteIncident(id) {
    if (!window.confirm('Delete this incident? This cannot be undone.')) return;
    setBusyId(id);
    await run(() => api.remove(id), 'Incident deleted.');
    setBusyId('');
  }

  function setFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function openCreateForm() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEditForm(incident) {
    setEditing(incident);
    setFormOpen(true);
  }

  const totalIncidents = STATUSES.reduce((total, status) => total + (stats[status] ?? 0), 0);
  const hasFilters = Boolean(filters.search || filters.status || filters.severity);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="OpsBoard overview">
          <Mark />
          <span>opsboard<span className="brand-period">.</span></span>
        </a>

        <div className="workspace-switcher">
          <span className="workspace-icon">N</span>
          <span className="workspace-copy"><strong>Ops workspace</strong><small>Incident response</small></span>
          <span className="switcher-caret" aria-hidden="true">⌄</span>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#overview"><span className="nav-glyph">◫</span> Overview</a>
          <a className="nav-link" href="#incidents"><span className="nav-glyph">▤</span> Incidents <span className="nav-count">{stats.open + stats.investigating}</span></a>
        </nav>

        <div className="sidebar-bottom">
          <div className="workflow-card">
            <div className="workflow-card-heading"><span className="workflow-pulse" /> RESPONSE FLOW</div>
            <p>Keep incidents moving</p>
            <div className="workflow-steps">
              <span>Open</span><i /><span>Investigating</span><i /><span>Resolved</span>
            </div>
          </div>
          <div className="profile">
            <span className="profile-avatar">OP</span>
            <span className="profile-copy"><strong>Ops team</strong><small>Incident response</small></span>
            <span className="profile-menu" aria-hidden="true">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <div className="topbar">
          <div className="breadcrumbs"><span>Ops workspace</span><b>/</b><strong>Overview</strong></div>
          <div className="topbar-actions">
            <span className={`connection-indicator connection-${connection}`}><i />{connection === 'online' ? 'API connected' : connection === 'offline' ? 'API unavailable' : 'Connecting…'}</span>
            <button className="button button-primary button-small" onClick={openCreateForm}>
              <span aria-hidden="true">＋</span> Report incident
            </button>
          </div>
        </div>

        <div className="page-heading">
          <div>
            <p className="eyebrow">OPERATIONS CENTER</p>
            <h1>Incident command</h1>
            <p className="page-subtitle">A clear view of what needs attention and what’s been resolved.</p>
          </div>
          <button className="button button-secondary refresh-button" onClick={load} disabled={loading}>
            <span aria-hidden="true" className={loading ? 'refresh-icon spinning' : 'refresh-icon'}>↻</span>
            Refresh
          </button>
        </div>

        <section className="command-banner" aria-label="Incident summary">
          <div className="banner-copy">
            <span className="banner-kicker"><span /> YOUR OPERATIONS, IN FOCUS</span>
            <h2>Every incident.<br /><span>One clear response.</span></h2>
            <p>Capture the signal, coordinate the response, and close the loop.</p>
            <button className="button button-light" onClick={openCreateForm}>
              Start an incident <span aria-hidden="true">↗</span>
            </button>
          </div>
          <div className="banner-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="orbit-core"><Mark small /></div>
            <span className="orbit-dot dot-one" />
            <span className="orbit-dot dot-two" />
            <span className="orbit-dot dot-three" />
            <div className="banner-total"><span>TRACKED INCIDENTS</span><strong>{totalIncidents.toString().padStart(2, '0')}</strong></div>
          </div>
        </section>

        {error && <div className="message message-error" role="alert"><span>!</span>{error}<button onClick={() => setError('')} aria-label="Dismiss error">×</button></div>}
        {notice && <div className="message message-success" role="status"><span>✓</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></div>}

        <section className="metrics" aria-label="Incident totals">
          {[
            { status: 'open', label: 'Open incidents', description: 'Awaiting investigation', icon: '○', tone: 'red' },
            { status: 'investigating', label: 'Investigating', description: 'Response in progress', icon: '⌁', tone: 'amber' },
            { status: 'resolved', label: 'Resolved', description: 'Closed successfully', icon: '✓', tone: 'green' },
          ].map(({ status, label, description, icon, tone }) => (
            <button
              className={`metric-card metric-${tone}${filters.status === status ? ' metric-selected' : ''}`}
              key={status}
              onClick={() => setFilters((current) => ({ ...current, status: current.status === status ? '' : status }))}
              aria-pressed={filters.status === status}
            >
              <span className={`metric-icon metric-icon-${tone}`} aria-hidden="true">{icon}</span>
              <span className="metric-text"><span>{label}</span><strong>{stats[status] ?? 0}</strong><small>{description}</small></span>
              <span className="metric-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </section>

        <section className="incident-section" id="incidents">
          <div className="section-heading">
            <div>
              <div className="section-title-row"><h2>Incident inbox</h2><span className="result-count">{visibleIncidents.length}</span></div>
              <p>Search, prioritize, and move work forward.</p>
            </div>
            <div className="inbox-tools">
              <label className="sort-control"><span>Sort by</span>
                <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort incidents">
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="severity">Highest severity</option>
                </select>
              </label>
            </div>
          </div>

          <div className="filter-bar">
            <label className="search-field">
              <SearchIcon />
              <input name="search" value={filters.search} onChange={setFilter} placeholder="Search incidents or services..." aria-label="Search incidents" />
              {filters.search && <button type="button" onClick={() => setFilters((current) => ({ ...current, search: '' }))} aria-label="Clear search">×</button>}
            </label>
            <label className="filter-select"><span className="sr-only">Filter by status</span>
              <select name="status" value={filters.status} onChange={setFilter}>
                <option value="">All statuses</option>
                {STATUSES.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
              </select>
            </label>
            <label className="filter-select"><span className="sr-only">Filter by severity</span>
              <select name="severity" value={filters.severity} onChange={setFilter}>
                <option value="">All severities</option>
                {SEVERITIES.map((severity) => <option key={severity} value={severity}>{severity[0].toUpperCase() + severity.slice(1)}</option>)}
              </select>
            </label>
            {hasFilters && <button className="clear-filters" onClick={() => setFilters({ search: '', status: '', severity: '' })}>Clear filters</button>}
          </div>

          {loading ? (
            <div className="loading-state"><span className="loading-spinner" /> Loading incident data…</div>
          ) : error && !incidents.length ? (
            <div className="empty-state">
              <div className="empty-illustration" aria-hidden="true">!</div>
              <h3>Couldn’t load incidents</h3>
              <p>Check that the API and MongoDB are running, then try again.</p>
              <button className="button button-secondary" onClick={load}>Try again</button>
            </div>
          ) : (
            <IncidentList
              incidents={visibleIncidents}
              hasFilters={hasFilters}
              busyId={busyId}
              onEdit={openEditForm}
              onStatus={changeStatus}
              onDelete={deleteIncident}
              onCreate={openCreateForm}
            />
          )}
          <div className="list-footer">
            <span>Showing {visibleIncidents.length} of {totalIncidents} incidents</span>
            <span>Latest 100 incidents</span>
          </div>
        </section>

        <footer className="app-footer"><span><Mark small /> OpsBoard</span><span>Stay calm. Resolve together.</span></footer>
      </main>

      {formOpen && (
        <IncidentForm
          key={editing?._id ?? 'new'}
          incident={editing}
          onSave={save}
          onCancel={() => { setFormOpen(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

export default App;
