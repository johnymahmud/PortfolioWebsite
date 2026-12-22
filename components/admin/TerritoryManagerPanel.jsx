'use client';

import { useState } from 'react';
import { getAdminAuthHeaders } from '@/lib/supabase/client';

export default function TerritoryManagerPanel({ territories = [], onUpdated }) {
  const [newName, setNewName] = useState('');
  const [newKicker, setNewKicker] = useState('');
  const [newEyebrow, setNewEyebrow] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategories, setNewCategories] = useState('');

  const [editingMeta, setEditingMeta] = useState({});
  const [categoryInputs, setCategoryInputs] = useState({});
  const [busyId, setBusyId] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const getDraft = (territory) =>
    editingMeta[territory.id] || {
      name: territory.name || '',
      kicker: territory.kicker || '',
      eyebrow: territory.eyebrow || '',
      description: territory.description || '',
      sort_order: territory.sort_order ?? 1,
      is_active: territory.is_active ?? true,
    };

  const updateDraft = (id, territory, patch) => {
    setEditingMeta((prev) => ({
      ...prev,
      [id]: { ...getDraft(territory), ...patch },
    }));
  };

  const handleSaveTerritoryMeta = async (territory) => {
    if (String(territory.id).startsWith('default-')) {
      setStatusMsg('Error: Please run scripts/supabase-profile-cv-setup.sql in Supabase first to edit territories.');
      return;
    }
    const draft = getDraft(territory);
    setBusyId(`save-${territory.id}`);
    setStatusMsg('');
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`/api/v1/territories/${territory.id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to update territory.');

      setStatusMsg(`Updated "${draft.name}" successfully.`);
      await onUpdated();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setBusyId('');
    }
  };

  const handleCreateTerritory = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setBusyId('create');
    setStatusMsg('');
    try {
      const headers = await getAdminAuthHeaders();
      const categories = newCategories
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const res = await fetch('/api/v1/territories', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          kicker: newKicker.trim() || 'Creative Territory',
          eyebrow: newEyebrow.trim() || newName.trim().toUpperCase(),
          description: newDescription.trim(),
          categories,
          sort_order: territories.length + 1,
          is_active: true,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Could not create territory.');

      setNewName('');
      setNewKicker('');
      setNewEyebrow('');
      setNewDescription('');
      setNewCategories('');
      setStatusMsg('New Creative Territory added!');
      await onUpdated();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setBusyId('');
    }
  };

  const handleAddCategory = async (territory) => {
    const raw = (categoryInputs[territory.id] || '').trim();
    if (!raw) return;
    if (String(territory.id).startsWith('default-')) {
      setStatusMsg('Error: Please run scripts/supabase-profile-cv-setup.sql in Supabase first to edit territories.');
      return;
    }

    setBusyId(territory.id);
    setStatusMsg('');
    try {
      const headers = await getAdminAuthHeaders();
      const updatedCategories = Array.from(new Set([...(territory.categories || []), raw]));
      const res = await fetch(`/api/v1/territories/${territory.id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: updatedCategories }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to add category.');

      setCategoryInputs((prev) => ({ ...prev, [territory.id]: '' }));
      setStatusMsg(`Added category "${raw}" to ${territory.name}.`);
      await onUpdated();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setBusyId('');
    }
  };

  const handleRemoveCategory = async (territory, catToRemove) => {
    if (String(territory.id).startsWith('default-')) return;
    setBusyId(territory.id);
    setStatusMsg('');
    try {
      const headers = await getAdminAuthHeaders();
      const updatedCategories = (territory.categories || []).filter((c) => c !== catToRemove);
      const res = await fetch(`/api/v1/territories/${territory.id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: updatedCategories }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to remove category.');
      await onUpdated();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteTerritory = async (territory) => {
    if (String(territory.id).startsWith('default-')) return;
    if (
      !window.confirm(
        `Delete territory "${territory.name}"? Existing projects keep their data, but the territory won't appear in /work.`
      )
    ) {
      return;
    }
    setBusyId(territory.id);
    setStatusMsg('');
    try {
      const headers = await getAdminAuthHeaders();
      const res = await fetch(`/api/v1/territories/${territory.id}`, {
        method: 'DELETE',
        headers,
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Failed to delete territory.');
      setStatusMsg(`Deleted "${territory.name}".`);
      await onUpdated();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {statusMsg && (
        <p
          style={{
            margin: 0,
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            background: statusMsg.startsWith('Error')
              ? 'rgba(248,113,113,0.12)'
              : 'rgba(74,222,128,0.12)',
            color: statusMsg.startsWith('Error') ? '#f87171' : '#4ade80',
            fontSize: '0.9rem',
          }}
        >
          {statusMsg}
        </p>
      )}

      {/* EXISTING TERRITORIES GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
        {territories.map((territory) => {
          const draft = getDraft(territory);
          const isDefaultFallback = String(territory.id).startsWith('default-');
          const routePath = ['fine-arts', 'professional-works', 'passion-works'].includes(territory.slug)
            ? `/${territory.slug}`
            : `/work/${territory.slug}`;

          return (
            <article
              key={territory.id || territory.name}
              style={{
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '12px',
                padding: '1.25rem',
                background: 'rgba(255,255,255,0.025)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.95rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <strong style={{ fontSize: '1.1rem' }}>{territory.name}</strong>
                  <small style={{ display: 'block', color: 'var(--muted)', marginTop: '0.15rem' }}>
                    Public URL: <code>{routePath}</code>
                  </small>
                </div>
                {!isDefaultFallback && (
                  <button
                    type="button"
                    className="admin-danger-button"
                    style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }}
                    disabled={busyId === territory.id}
                    onClick={() => handleDeleteTerritory(territory)}
                  >
                    Delete
                  </button>
                )}
              </div>

              {/* METADATA FIELDS */}
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>TERRITORY NAME</label>
                  <input
                    type="text"
                    value={draft.name}
                    disabled={isDefaultFallback}
                    onChange={(e) => updateDraft(territory.id, territory, { name: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>SORT ORDER</label>
                  <input
                    type="number"
                    min="1"
                    value={draft.sort_order}
                    disabled={isDefaultFallback}
                    onChange={(e) => updateDraft(territory.id, territory, { sort_order: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>KICKER</label>
                  <input
                    type="text"
                    value={draft.kicker}
                    disabled={isDefaultFallback}
                    onChange={(e) => updateDraft(territory.id, territory, { kicker: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>EYEBROW</label>
                  <input
                    type="text"
                    value={draft.eyebrow}
                    disabled={isDefaultFallback}
                    onChange={(e) => updateDraft(territory.id, territory, { eyebrow: e.target.value })}
                  />
                </div>
                <div className="admin-field admin-field-full">
                  <label>DESCRIPTION</label>
                  <textarea
                    rows="2"
                    value={draft.description}
                    disabled={isDefaultFallback}
                    onChange={(e) => updateDraft(territory.id, territory, { description: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                <label className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.is_active)}
                    disabled={isDefaultFallback}
                    onChange={(e) => updateDraft(territory.id, territory, { is_active: e.target.checked })}
                  />
                  <span>Active on public site</span>
                </label>
                {!isDefaultFallback && (
                  <button
                    type="button"
                    className="admin-secondary-button"
                    disabled={busyId === `save-${territory.id}`}
                    onClick={() => handleSaveTerritoryMeta(territory)}
                  >
                    {busyId === `save-${territory.id}` ? 'Saving…' : 'Save Details'}
                  </button>
                )}
              </div>

              {/* CATEGORIES */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.85rem' }}>
                <small style={{ color: 'var(--muted)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Categories ({(territory.categories || []).length})
                </small>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {(territory.categories || []).map((cat) => (
                    <span
                      key={cat}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.28rem 0.65rem',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.14)',
                      }}
                    >
                      {cat}
                      {!isDefaultFallback && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(territory, cat)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#a1a1aa',
                            cursor: 'pointer',
                            padding: 0,
                            fontSize: '0.9rem',
                          }}
                          title={`Remove ${cat}`}
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.8rem' }}>
                  <input
                    type="text"
                    placeholder={`Add category to ${territory.name}...`}
                    value={categoryInputs[territory.id] || ''}
                    onChange={(e) =>
                      setCategoryInputs((prev) => ({ ...prev, [territory.id]: e.target.value }))
                    }
                    style={{
                      flex: 1,
                      minHeight: '38px',
                      padding: '0.4rem 0.75rem',
                      borderRadius: '6px',
                      border: '1px solid rgba(255,255,255,0.14)',
                      background: 'rgba(255,255,255,0.04)',
                      color: '#f4f4f5',
                    }}
                  />
                  <button
                    type="button"
                    className="admin-secondary-button"
                    disabled={busyId === territory.id}
                    onClick={() => handleAddCategory(territory)}
                  >
                    + Add Category
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* ADD NEW TERRITORY FORM */}
      <form
        onSubmit={handleCreateTerritory}
        style={{
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '12px',
          padding: '1.5rem',
          background: 'rgba(255,255,255,0.025)',
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem' }}>
          + Add Brand New Creative Territory
        </h3>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label htmlFor="panel-new-territory-name">TERRITORY NAME *</label>
            <input
              id="panel-new-territory-name"
              type="text"
              required
              placeholder="e.g. AI Creative Lab"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="panel-new-territory-kicker">KICKER LABEL</label>
            <input
              id="panel-new-territory-kicker"
              type="text"
              placeholder="e.g. Experimental & Generative"
              value={newKicker}
              onChange={(e) => setNewKicker(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="panel-new-territory-eyebrow">EYEBROW TAGLINE</label>
            <input
              id="panel-new-territory-eyebrow"
              type="text"
              placeholder="e.g. GENERATIVE ART · MOTION · R&D"
              value={newEyebrow}
              onChange={(e) => setNewEyebrow(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="panel-new-territory-categories">INITIAL CATEGORIES (COMMA SEPARATED)</label>
            <input
              id="panel-new-territory-categories"
              type="text"
              placeholder="e.g. AI Art, Motion Direction, Concept Films"
              value={newCategories}
              onChange={(e) => setNewCategories(e.target.value)}
            />
          </div>
          <div className="admin-field admin-field-full">
            <label htmlFor="panel-new-territory-desc">SHORT DESCRIPTION</label>
            <textarea
              id="panel-new-territory-desc"
              rows="2"
              placeholder="Shown at the top of the public territory gallery page..."
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
          </div>
        </div>
        <div className="project-form-actions" style={{ marginTop: '1rem' }}>
          <button type="submit" className="admin-primary-button" disabled={busyId === 'create'}>
            {busyId === 'create' ? 'Creating…' : 'Create Creative Territory'}
          </button>
        </div>
      </form>
    </div>
  );
}
