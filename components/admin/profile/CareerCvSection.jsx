'use client';

export default function CareerCvSection({
  form,
  cardBoxStyle,
  uploadingField,
  updateField,
  updateArrayItem,
  addArrayItem,
  removeArrayItem,
  handlePdfUpload,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* EXPERIENCES */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Work Experience & Career Timeline</h3>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() =>
              addArrayItem('experiences', {
                id: `exp-${Date.now()}`,
                period: '',
                role: '',
                organization: '',
                location: 'Bangladesh',
                description: '',
                is_featured_home: true,
              })
            }
          >
            + Add Experience
          </button>
        </div>
        {(form.experiences || []).map((exp, idx) => (
          <div key={exp.id || idx} style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>PERIOD / YEAR</label>
                <input
                  type="text"
                  placeholder="e.g. 2022 – Present"
                  value={exp.period}
                  onChange={(e) => updateArrayItem('experiences', idx, { period: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>JOB ROLE / DESIGNATION</label>
                <input
                  type="text"
                  placeholder="e.g. Art Director"
                  value={exp.role}
                  onChange={(e) => updateArrayItem('experiences', idx, { role: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>AGENCY / ORGANIZATION</label>
                <input
                  type="text"
                  placeholder="Company or Studio"
                  value={exp.organization}
                  onChange={(e) => updateArrayItem('experiences', idx, { organization: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>LOCATION</label>
                <input
                  type="text"
                  value={exp.location || ''}
                  onChange={(e) => updateArrayItem('experiences', idx, { location: e.target.value })}
                />
              </div>
              <div className="admin-field admin-field-full">
                <label>RESPONSIBILITIES / IMPACT</label>
                <textarea
                  rows="2"
                  value={exp.description}
                  onChange={(e) => updateArrayItem('experiences', idx, { description: e.target.value })}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={Boolean(exp.is_featured_home)}
                  onChange={(e) => updateArrayItem('experiences', idx, { is_featured_home: e.target.checked })}
                />
                <span>Feature in Homepage Creative Journey</span>
              </label>
              <button
                type="button"
                className="admin-danger-button"
                style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                onClick={() => removeArrayItem('experiences', idx)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* EDUCATION */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Education & Academic Qualifications</h3>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() =>
              addArrayItem('education', {
                id: `edu-${Date.now()}`,
                year: '',
                degree: '',
                institution: '',
                details: '',
              })
            }
          >
            + Add Education
          </button>
        </div>
        {(form.education || []).map((edu, idx) => (
          <div key={edu.id || idx} style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.9rem' }}>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>DEGREE / CERTIFICATION</label>
                <input
                  type="text"
                  placeholder="e.g. BFA in Graphic Design"
                  value={edu.degree}
                  onChange={(e) => updateArrayItem('education', idx, { degree: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>INSTITUTION</label>
                <input
                  type="text"
                  placeholder="University / Institute"
                  value={edu.institution}
                  onChange={(e) => updateArrayItem('education', idx, { institution: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>PASSING YEAR / SPAN</label>
                <input
                  type="text"
                  placeholder="e.g. 2016"
                  value={edu.year}
                  onChange={(e) => updateArrayItem('education', idx, { year: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>MAJOR / HIGHLIGHTS</label>
                <input
                  type="text"
                  value={edu.details || ''}
                  onChange={(e) => updateArrayItem('education', idx, { details: e.target.value })}
                />
              </div>
            </div>
            <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="admin-danger-button"
                style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                onClick={() => removeArrayItem('education', idx)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* SKILLS */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Skills & Tools (Grouped)</h3>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() =>
              addArrayItem('skills', {
                id: `sk-${Date.now()}`,
                category: 'New Skill Group',
                items: [],
              })
            }
          >
            + Add Skill Group
          </button>
        </div>
        {(form.skills || []).map((grp, idx) => (
          <div key={grp.id || idx} style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.9rem' }}>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>SKILL GROUP NAME</label>
                <input
                  type="text"
                  value={grp.category}
                  onChange={(e) => updateArrayItem('skills', idx, { category: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>SKILLS (COMMA SEPARATED)</label>
                <input
                  type="text"
                  value={(grp.items || []).join(', ')}
                  onChange={(e) =>
                    updateArrayItem('skills', idx, {
                      items: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
            </div>
            <div style={{ textAlign: 'right', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="admin-danger-button"
                style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                onClick={() => removeArrayItem('skills', idx)}
              >
                Remove Group
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* RECOGNITIONS */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Awards, Exhibitions & Publications</h3>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() =>
              addArrayItem('recognitions', {
                id: `rec-${Date.now()}`,
                type: 'Awards',
                title: '',
                issuer: '',
                year: '',
              })
            }
          >
            + Add Recognition
          </button>
        </div>
        {(form.recognitions || []).map((rec, idx) => (
          <div key={rec.id || idx} style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.8rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Type (Awards/Exhibitions)"
              value={rec.type}
              onChange={(e) => updateArrayItem('recognitions', idx, { type: e.target.value })}
              style={{ width: '160px' }}
            />
            <input
              type="text"
              placeholder="Title / Milestone"
              value={rec.title}
              onChange={(e) => updateArrayItem('recognitions', idx, { title: e.target.value })}
              style={{ flex: 2, minWidth: '200px' }}
            />
            <input
              type="text"
              placeholder="Issuer / Gallery"
              value={rec.issuer || ''}
              onChange={(e) => updateArrayItem('recognitions', idx, { issuer: e.target.value })}
              style={{ flex: 1, minWidth: '140px' }}
            />
            <input
              type="text"
              placeholder="Year"
              value={rec.year || ''}
              onChange={(e) => updateArrayItem('recognitions', idx, { year: e.target.value })}
              style={{ width: '90px' }}
            />
            <button
              type="button"
              className="admin-danger-button"
              style={{ padding: '0.35rem 0.65rem' }}
              onClick={() => removeArrayItem('recognitions', idx)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* LANGUAGES & CUSTOM PDF */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Languages & Optional Custom PDF CV</h3>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => addArrayItem('languages', { name: '', proficiency: '' })}
          >
            + Add Language
          </button>
        </div>
        {(form.languages || []).map((lang, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Language (e.g. Bengali)"
              value={lang.name}
              onChange={(e) => updateArrayItem('languages', idx, { name: e.target.value })}
              style={{ flex: 1 }}
            />
            <input
              type="text"
              placeholder="Proficiency (e.g. Native)"
              value={lang.proficiency}
              onChange={(e) => updateArrayItem('languages', idx, { proficiency: e.target.value })}
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="admin-danger-button"
              style={{ padding: '0.35rem 0.65rem' }}
              onClick={() => removeArrayItem('languages', idx)}
            >
              ✕
            </button>
          </div>
        ))}

        <div className="admin-field" style={{ marginTop: '0.8rem' }}>
          <label>OPTIONAL CUSTOM PDF CV UPLOAD (MAX 10 MB)</label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => handlePdfUpload(e.target.files?.[0])}
          />
          {uploadingField === 'custom_cv_pdf_url' && <small style={{ color: '#3b82f6' }}>Uploading PDF…</small>}
          {form.custom_cv_pdf_url ? (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.4rem' }}>
              <a href={form.custom_cv_pdf_url} target="_blank" rel="noreferrer" style={{ color: '#60a5fa', fontSize: '0.85rem' }}>
                View Uploaded Custom PDF ↗
              </a>
              <button
                type="button"
                className="admin-secondary-button"
                style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
                onClick={() => updateField('custom_cv_pdf_url', '')}
              >
                Remove PDF
              </button>
            </div>
          ) : (
            <small>Auto-generated 1–2 page print-ready CV is always available at /cv.</small>
          )}
        </div>
      </div>
    </div>
  );
}
