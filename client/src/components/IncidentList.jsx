const ACTIONS = {
  open: [['investigating', 'Start investigating']],
  investigating: [['resolved', 'Resolve'], ['open', 'Move to open']],
  resolved: [['open', 'Reopen']],
};

const DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function incidentAge(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function IncidentList({ incidents, hasFilters, busyId, onEdit, onStatus, onDelete, onCreate }) {
  if (!incidents.length) {
    return (
      <div className="empty-state">
        <div className="empty-illustration" aria-hidden="true"><span>✓</span></div>
        <h3>{hasFilters ? 'No matching incidents' : 'You’re all caught up'}</h3>
        <p>{hasFilters ? 'Try adjusting your search or filters to find what you’re looking for.' : 'There are no incidents to work on right now. That’s a good thing.'}</p>
        {hasFilters ? (
          <span className="empty-hint">Clear filters above to see all incidents.</span>
        ) : (
          <button className="button button-primary" onClick={onCreate}>Report an incident <span aria-hidden="true">↗</span></button>
        )}
      </div>
    );
  }

  return (
    <div className="incident-list">
      {incidents.map((incident) => (
        <article key={incident._id} className={`incident-card severity-${incident.severity}`}>
          <div className="incident-accent" />
          <div className="incident-card-content">
            <div className="incident-topline">
              <div className="incident-badges">
                <span className={`severity-badge severity-badge-${incident.severity}`}><i />{incident.severity}</span>
                <span className={`status-badge status-badge-${incident.status}`}><i />{incident.status}</span>
              </div>
              <button className="icon-button more-button" aria-label={`More actions for ${incident.title}`} onClick={() => onEdit(incident)}>•••</button>
            </div>
            <h3>{incident.title}</h3>
            <div className="service-line"><span className="service-icon" aria-hidden="true">⌘</span><span>{incident.service}</span><span className="service-divider">·</span><span>INC-{incident._id.slice(-6).toUpperCase()}</span></div>
            {incident.description && <p className="incident-description">{incident.description}</p>}
            <div className="incident-card-footer">
              <div className="incident-time">
                <span aria-hidden="true">◷</span>
                <time dateTime={incident.createdAt} title={new Date(incident.createdAt).toLocaleString()}>
                  Reported {incidentAge(incident.createdAt)} <span className="time-detail">· {DATE_FORMAT.format(new Date(incident.createdAt))}</span>
                </time>
              </div>
              <div className="incident-actions">
                {ACTIONS[incident.status].map(([next, label]) => (
                  <button
                    key={next}
                    className={next === 'resolved' ? 'text-action action-resolve' : 'text-action'}
                    onClick={() => onStatus(incident._id, next)}
                    disabled={busyId === incident._id}
                  >{busyId === incident._id ? 'Saving…' : label}</button>
                ))}
                <button className="text-action" onClick={() => onEdit(incident)} disabled={busyId === incident._id}>Edit</button>
                <button className="text-action action-delete" onClick={() => onDelete(incident._id)} disabled={busyId === incident._id}>Delete</button>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
