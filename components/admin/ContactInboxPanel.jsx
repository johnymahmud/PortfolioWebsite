'use client';

import { useState } from 'react';
import { getAdminAuthHeaders } from '@/lib/supabase/client';

export default function ContactInboxPanel({ messages = [], onRefresh }) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [busyId, setBusyId] = useState('');

  const filtered = filterStatus === 'all'
    ? messages
    : messages.filter((m) => m.status === filterStatus);

  const handleUpdateStatus = async (id, status) => {
    setBusyId(id);
    try {
      const headers = await getAdminAuthHeaders();
      await fetch('/api/v1/contact', {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      await onRefresh();
    } catch (err) {
      console.error('Failed to update message status:', err);
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contact message permanently?')) return;
    setBusyId(id);
    try {
      const headers = await getAdminAuthHeaders();
      await fetch(`/api/v1/contact?id=${id}`, {
        method: 'DELETE',
        headers,
      });
      await onRefresh();
    } catch (err) {
      console.error('Failed to delete message:', err);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-filter-group">
        {['all', 'unread', 'read', 'archived'].map((st) => (
          <button
            key={st}
            type="button"
            className={`journal-filter-button ${filterStatus === st ? 'is-active' : ''}`}
            onClick={() => setFilterStatus(st)}
          >
            {st.toUpperCase()}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty-state">
          <h3>No {filterStatus === 'all' ? '' : filterStatus} contact inquiries yet.</h3>
          <p>Messages submitted via your portfolio Contact form will appear here.</p>
        </div>
      ) : (
        <div className="admin-comments-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map((msg) => (
            <article
              key={msg.id}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border:
                  msg.status === 'unread'
                    ? '1px solid rgba(59,130,246,0.45)'
                    : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                padding: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '1rem' }}>{msg.subject}</strong>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        padding: '2px 8px',
                        borderRadius: '99px',
                        textTransform: 'uppercase',
                        background:
                          msg.status === 'unread'
                            ? 'rgba(59,130,246,0.2)'
                            : msg.status === 'archived'
                            ? 'rgba(161,161,170,0.15)'
                            : 'rgba(34,197,94,0.15)',
                        color:
                          msg.status === 'unread'
                            ? '#60a5fa'
                            : msg.status === 'archived'
                            ? '#a1a1aa'
                            : '#4ade80',
                      }}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <small style={{ color: 'var(--muted)', display: 'block', marginTop: '0.25rem' }}>
                    From: {msg.name} ({msg.email}) · {new Date(msg.created_at).toLocaleString()}
                  </small>
                </div>

                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                  className="admin-secondary-button"
                  style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem', textDecoration: 'none' }}
                >
                  Reply via Email ↗
                </a>
              </div>

              <p style={{ margin: '0.9rem 0', lineHeight: 1.6, whiteSpace: 'pre-line', color: '#e4e4e7' }}>
                {msg.message}
              </p>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {msg.status !== 'read' && (
                  <button
                    type="button"
                    className="admin-secondary-button"
                    style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem' }}
                    disabled={busyId === msg.id}
                    onClick={() => handleUpdateStatus(msg.id, 'read')}
                  >
                    ✓ Mark Read
                  </button>
                )}
                {msg.status !== 'archived' && (
                  <button
                    type="button"
                    className="admin-secondary-button"
                    style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem' }}
                    disabled={busyId === msg.id}
                    onClick={() => handleUpdateStatus(msg.id, 'archived')}
                  >
                    Archive
                  </button>
                )}
                <button
                  type="button"
                  className="admin-danger-button"
                  style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem', marginLeft: 'auto' }}
                  disabled={busyId === msg.id}
                  onClick={() => handleDelete(msg.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
