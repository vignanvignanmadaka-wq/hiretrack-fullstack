import { useState } from 'react';

const STAGES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];

export function KanbanBoard({ applications, onCreate, onUpdate, onDelete }) {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    company: '',
    role: '',
    status: 'Applied',
    location: '',
    salaryRange: '',
    jobUrl: '',
    notes: '',
  });

  const filtered = applications.filter((app) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return [app.company, app.role, app.location, app.notes].join(' ').toLowerCase().includes(q);
  });

  async function handleAdd(e) {
    e.preventDefault();
    await onCreate(form);
    setForm({
      company: '',
      role: '',
      status: 'Applied',
      location: '',
      salaryRange: '',
      jobUrl: '',
      notes: '',
    });
    setShowForm(false);
  }

  return (
    <section className="board-section">
      <div className="board-toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Search company, role, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Close Form' : '+ Add Application'}
        </button>
      </div>

      {showForm && (
        <form className="inline-form" onSubmit={handleAdd}>
          <input
            type="text"
            required
            placeholder="Company *"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
          />
          <input
            type="text"
            required
            placeholder="Role Title *"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Location (e.g., Remote)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <input
            type="url"
            placeholder="Job Posting URL"
            value={form.jobUrl}
            onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
          />
          <input
            type="text"
            placeholder="Notes / Prep"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <button type="submit" className="btn-primary">
            Save Application
          </button>
        </form>
      )}

      <div className="kanban-grid">
        {STAGES.map((stage) => {
          const items = filtered.filter((app) => app.status === stage);
          return (
            <div key={stage} className="kanban-col">
              <div className="col-header">
                <h3>{stage}</h3>
                <span className="count-pill">{items.length}</span>
              </div>

              <div className="col-cards">
                {items.length === 0 && <p className="empty-col">No applications</p>}
                {items.map((item) => (
                  <article key={item.id} className="job-card">
                    <div className="job-card-top">
                      <strong>{item.company}</strong>
                      <button
                        type="button"
                        className="icon-del"
                        onClick={() => onDelete(item.id)}
                        aria-label={`Delete ${item.company}`}
                      >
                        &times;
                      </button>
                    </div>
                    <p className="job-role">{item.role}</p>
                    {item.location && <p className="job-meta">{item.location}</p>}
                    {item.notes && <p className="job-notes">{item.notes}</p>}
                    <div className="job-footer">
                      <select
                        aria-label={`Move ${item.company} stage`}
                        value={item.status}
                        onChange={(e) => onUpdate(item.id, { status: e.target.value })}
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      {item.jobUrl && (
                        <a href={item.jobUrl} target="_blank" rel="noopener noreferrer">
                          Link ↗
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
