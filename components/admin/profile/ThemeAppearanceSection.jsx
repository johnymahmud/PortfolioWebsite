'use client';

import {
  DEFAULT_DESIGN_TOKENS,
  THEME_PRESETS,
  FONT_PRESETS,
} from '@/lib/supabase/profile';

export default function ThemeAppearanceSection({
  form,
  cardBoxStyle,
  updateField,
  updateDesignToken,
  resetDesignTokens,
}) {
  const tokens = { ...DEFAULT_DESIGN_TOKENS, ...(form.design_tokens || {}) };

  const fontControls = [
    { key: 'nav_font_size', label: 'Top Navbar Links', min: 12, max: 17, step: 0.5, unit: 'px' },
    { key: 'eyebrow_font_size', label: 'Hero Eyebrow Text', min: 11.5, max: 17, step: 0.5, unit: 'px' },
    { key: 'section_label_size', label: 'Section Labels (01 / 02 / 03)', min: 11, max: 16, step: 0.5, unit: 'px' },
    { key: 'meta_font_size', label: 'Metadata / Badges / Tags', min: 11.5, max: 16, step: 0.5, unit: 'px' },
    { key: 'body_font_size', label: 'Base Body Copy', min: 14, max: 20, step: 0.5, unit: 'px' },
    { key: 'heading_scale', label: 'Heading Scale Multiplier', min: 0.8, max: 1.25, step: 0.05, unit: 'x' },
  ];

  const headingWeightOptions = [
    { value: 300, label: '300 · Light' },
    { value: 400, label: '400 · Regular' },
    { value: 500, label: '500 · Medium' },
    { value: 600, label: '600 · SemiBold' },
    { value: 700, label: '700 · Bold' },
    { value: 800, label: '800 · ExtraBold' },
  ];

  const bodyWeightOptions = [
    { value: 300, label: '300 · Light' },
    { value: 400, label: '400 · Regular' },
    { value: 500, label: '500 · Medium' },
    { value: 600, label: '600 · SemiBold' },
  ];

  const fontColorControls = [
    { key: 'heading_color', label: 'Heading Font Color (--heading-color)', allowWhiteBtn: true },
    { key: 'text_color', label: 'Primary UI & Link Text (--text)', allowWhiteBtn: true },
    { key: 'body_color', label: 'Body Paragraph Copy (--body-color)', allowWhiteBtn: true },
    { key: 'muted_color', label: 'Eyebrows, Labels & Metadata (--muted)', allowWhiteBtn: false },
  ];

  const surfaceColorControls = [
    { key: 'bg_color', label: 'Page Background (--bg)' },
    { key: 'surface_color', label: 'Card Surface (--surface)' },
    { key: 'surface_soft_color', label: 'Soft Surface / Pill (--surface-soft)' },
    { key: 'line_color', label: 'Dividers & Borders (--line)' },
    { key: 'accent_color', label: 'Highlight Accent (--accent)' },
  ];

  const hoverColorControls = [
    { key: 'hover_color', label: 'Link & Icon Hover Text (--hover-color)' },
    { key: 'hover_bg', label: 'Surface Hover Fill (--hover-bg)' },
    { key: 'button_bg', label: 'Primary Button Fill (--button-bg)' },
    { key: 'button_text', label: 'Primary Button Text (--button-text)' },
    { key: 'button_hover_bg', label: 'Button Hover Fill (--button-hover-bg)' },
    { key: 'button_hover_text', label: 'Button Hover Text (--button-hover-text)' },
  ];

  const toColorPickerHex = (value, fallback = '#1a1a1a') =>
    /^#[0-9a-fA-F]{6}$/.test(value || '') ? value : fallback;

  const handleColorEdit = (key, value) => {
    if (!tokens.use_custom_colors) {
      updateDesignToken('use_custom_colors', true);
    }
    updateDesignToken(key, value);
  };

  const applyCrispWhiteFonts = () => {
    updateDesignToken('use_custom_colors', true);
    updateDesignToken('heading_color', '#ffffff');
    updateDesignToken('text_color', '#ffffff');
    updateDesignToken('body_color', '#f4f4f5');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Curated Color Theme Presets</h3>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
              Applies across all public portfolio pages (`/`, `/work`, `/about`, `/journal`, `/cv`) while keeping Admin Studio dark.
            </p>
          </div>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => resetDesignTokens('all')}
          >
            Reset All Design Controls
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '0.35rem' }}>
          {THEME_PRESETS.map((preset) => {
            const active = form.theme_preset === preset.id && !tokens.use_custom_colors;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  updateField('theme_preset', preset.id);
                  updateDesignToken('use_custom_colors', false);
                }}
                style={{
                  textAlign: 'left',
                  padding: '1rem',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  border: active ? '2px solid #3b82f6' : '1px solid rgba(255,255,255,0.14)',
                  background: active ? 'rgba(59,130,246,0.12)' : 'rgba(255,255,255,0.03)',
                  color: '#f4f4f5',
                }}
              >
                <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{preset.label}</strong>
                <small style={{ color: '#a1a1aa' }}>{preset.description}</small>
              </button>
            );
          })}
        </div>
      </div>

      <div style={cardBoxStyle}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Single Variable Font System</h3>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.88rem' }}>
            One unified variable typeface per theme—hierarchy comes from weight &amp; size instead of mismatched fonts.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {FONT_PRESETS.map((preset) => {
            const active = form.font_preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => updateField('font_preset', preset.id)}
                style={{
                  textAlign: 'left',
                  padding: '1rem',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  border: active ? '2px solid #3b82f6' : '1px solid rgba(255,255,255,0.14)',
                  background: active ? 'rgba(59,130,246,0.12)' : 'rgba(255,255,255,0.03)',
                  color: '#f4f4f5',
                }}
              >
                <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{preset.label}</strong>
                <small style={{ color: '#a1a1aa' }}>{preset.description}</small>
              </button>
            );
          })}
        </div>
      </div>

      {/* CMS EDITABLE FONT SIZES & VARIABLE WEIGHTS */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Typography Scale &amp; Variable Weights</h3>
            <small style={{ color: 'var(--muted)' }}>
              Control font sizes, heading scale multiplier, and variable font weights across the entire public site.
            </small>
          </div>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => resetDesignTokens('fonts')}
          >
            Reset Typography
          </button>
        </div>

        <div className="admin-form-grid" style={{ marginTop: '0.5rem' }}>
          {fontControls.map((ctrl) => (
            <div key={ctrl.key} className="admin-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor={`token-${ctrl.key}`}>{ctrl.label.toUpperCase()}</label>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#93c5fd' }}>
                  {tokens[ctrl.key]}{ctrl.unit}
                </span>
              </div>
              <input
                id={`token-${ctrl.key}`}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={tokens[ctrl.key]}
                onChange={(e) => updateDesignToken(ctrl.key, parseFloat(e.target.value))}
                style={{ minHeight: 'auto', padding: 0, background: 'transparent', border: 'none' }}
              />
            </div>
          ))}

          <div className="admin-field">
            <label htmlFor="token-heading-weight">HEADING VARIABLE WEIGHT</label>
            <select
              id="token-heading-weight"
              value={tokens.heading_weight ?? 500}
              onChange={(e) => updateDesignToken('heading_weight', parseInt(e.target.value, 10))}
            >
              {headingWeightOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="token-body-weight">BODY VARIABLE WEIGHT</label>
            <select
              id="token-body-weight"
              value={tokens.body_weight ?? 400}
              onChange={(e) => updateDesignToken('body_weight', parseInt(e.target.value, 10))}
            >
              {bodyWeightOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* CMS FONT COLOR SCOPES (ALWAYS EDITABLE) */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Typography Font Colors</h3>
            <small style={{ color: 'var(--muted)' }}>
              Control crisp white (`#ffffff`) or custom font colors separately for Headings, Primary UI Text, Body Copy, and Metadata Labels. Picking any color automatically enables custom colors.
            </small>
          </div>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={applyCrispWhiteFonts}
          >
            Set Crisp White Fonts (#FFFFFF)
          </button>
        </div>

        <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
          {fontColorControls.map((ctrl) => (
            <div key={ctrl.key} className="admin-field">
              <label>{ctrl.label.toUpperCase()}</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="color"
                  value={toColorPickerHex(tokens[ctrl.key], '#ffffff')}
                  onChange={(e) => handleColorEdit(ctrl.key, e.target.value)}
                  style={{ width: '48px', minHeight: '40px', padding: '2px', cursor: 'pointer' }}
                />
                <input
                  type="text"
                  value={tokens[ctrl.key] || ''}
                  onChange={(e) => handleColorEdit(ctrl.key, e.target.value)}
                  placeholder="#ffffff"
                  style={{ flex: 1, fontFamily: 'var(--font-mono)' }}
                />
                {ctrl.allowWhiteBtn && (
                  <button
                    type="button"
                    className="admin-secondary-button"
                    onClick={() => handleColorEdit(ctrl.key, '#ffffff')}
                    style={{ minHeight: '40px', padding: '0 0.7rem', fontSize: '0.72rem' }}
                    title="Set pure white (#ffffff)"
                  >
                    White
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CMS FULL SURFACE, BORDER & HOVER COLOR OVERRIDES */}
      <div style={cardBoxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <label className="admin-checkbox-label" style={{ margin: 0 }}>
            <input
              type="checkbox"
              checked={Boolean(tokens.use_custom_colors)}
              onChange={(e) => updateDesignToken('use_custom_colors', e.target.checked)}
            />
            <span>
              CUSTOM COLOR PALETTE OVERRIDE ({tokens.use_custom_colors ? 'ACTIVE' : 'CLICK ANY COLOR TO ENABLE'})
            </span>
          </label>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => resetDesignTokens('colors')}
          >
            Reset to Theme Preset
          </button>
        </div>

        <div
          style={{
            marginTop: '0.6rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
          }}
        >
          <div>
            <small style={{ display: 'block', marginBottom: '0.6rem', color: 'var(--muted)', letterSpacing: '0.08em' }}>
              BACKGROUNDS, SURFACES &amp; BORDERS
            </small>
            <div className="admin-form-grid">
              {surfaceColorControls.map((ctrl) => (
                <div key={ctrl.key} className="admin-field">
                  <label>{ctrl.label.toUpperCase()}</label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={toColorPickerHex(tokens[ctrl.key])}
                      onChange={(e) => handleColorEdit(ctrl.key, e.target.value)}
                      style={{ width: '48px', minHeight: '40px', padding: '2px', cursor: 'pointer' }}
                    />
                    <input
                      type="text"
                      value={tokens[ctrl.key] || ''}
                      onChange={(e) => handleColorEdit(ctrl.key, e.target.value)}
                      style={{ flex: 1, fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <small style={{ display: 'block', marginBottom: '0.6rem', color: 'var(--muted)', letterSpacing: '0.08em' }}>
              HOVER &amp; BUTTON STATES
            </small>
            <div className="admin-form-grid">
              {hoverColorControls.map((ctrl) => (
                <div key={ctrl.key} className="admin-field">
                  <label>{ctrl.label.toUpperCase()}</label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={toColorPickerHex(tokens[ctrl.key])}
                      onChange={(e) => handleColorEdit(ctrl.key, e.target.value)}
                      style={{ width: '48px', minHeight: '40px', padding: '2px', cursor: 'pointer' }}
                    />
                    <input
                      type="text"
                      value={tokens[ctrl.key] || ''}
                      onChange={(e) => handleColorEdit(ctrl.key, e.target.value)}
                      placeholder="#hex or rgba(...)"
                      style={{ flex: 1, fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
