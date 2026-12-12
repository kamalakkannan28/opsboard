import { useEffect, useState } from 'react';

const EMPTY = { title: '', service: '', description: '', severity: 'medium' };

export default function IncidentForm({ incident, onSave, onCancel }) {
  const [values, setValues] = useState(() => incident ? { ...incident } : { ...EMPTY });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && !saving) onCancel();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [onCancel, saving]);

  function change(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave(values);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onCancel(); }}>
      <section className="incident-dialog" role="dialog" aria-modal="true" aria-labelledby="incident-form-title">
        <div className="dialog-heading">
          <div className="dialog-icon" aria-hidden="true">＋</div>
          <button type="button" className="icon-button dialog-close" onClick={onCancel} disabled={saving} aria-label="Close form">×</button>
          <p className="eyebrow">{incident ? 'UPDATE THE DETAILS' : 'NEW RESPONSE'}</p>
          <h2 id="incident-form-title">{incident ? 'Edit incident' : 'Report an incident'}</h2>
          <p className="dialog-subtitle">Capture what’s happening so your team can respond with clarity.</p>
        </div>
        <form className="incident-form" onSubmit={submit}>
          <label className="form-field">
            <span>Incident title <b>*</b></span>
            <input autoFocus name="title" value={values.title} onChange={change} required maxLength={100} placeholder="e.g. Checkout requests are failing" />
            <small>A concise summary of the issue.</small>
          </label>
          <div className="form-row">
            <label className="form-field">
              <span>Affected service <b>*</b></span>
              <input name="service" value={values.service} onChange={change} required maxLength={50} placeholder="e.g. Payments API" />
            </label>
            <label className="form-field">
              <span>Severity</span>
              <select name="severity" value={values.severity} onChange={change}>
                {['low', 'medium', 'high', 'critical'].map((severity) => <option key={severity} value={severity}>{severity[0].toUpperCase() + severity.slice(1)}</option>)}
              </select>
            </label>
          </div>
          <label className="form-field">
            <span>Description</span>
            <textarea name="description" value={values.description} onChange={change} rows={4} maxLength={1000} placeholder="Describe the impact, symptoms, and when it started…" />
            <small className="character-count">{values.description.length}/1000</small>
          </label>
          <div className="dialog-actions">
            <button type="button" className="button button-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
            <button className="button button-primary" disabled={saving}>
              {saving ? 'Saving…' : incident ? 'Save changes' : 'Create incident'}
              {!saving && <span aria-hidden="true">↗</span>}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
