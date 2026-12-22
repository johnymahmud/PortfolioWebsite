'use client';

export default function AccountSecuritySection({
  cardBoxStyle,
  adminEmail,
  onOpenPasswordModal,
  onLogout,
  onExportBlueprint,
  onImportBlueprint,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={cardBoxStyle}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Admin Account & Session Security</h3>
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          Signed in as: <strong style={{ color: '#f4f4f5' }}>{adminEmail}</strong>
        </p>
        <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
          <button
            type="button"
            className="admin-secondary-button"
            onClick={onOpenPasswordModal}
          >
            Change Admin Password
          </button>
          <button
            type="button"
            className="admin-logout-button"
            style={{ width: 'auto', padding: '0.65rem 1.4rem' }}
            onClick={onLogout}
          >
            Log Out
          </button>
        </div>
      </div>

      {/* TEMPLATE-READY SITE BLUEPRINT EXPORT / IMPORT */}
      <div style={cardBoxStyle}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Site Blueprint Export & Import (Template Ready)</h3>
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
          Export your complete portfolio configuration (Identity, Career/CV, Theme & Territory taxonomy) as a portable JSON file for backup or future template cloning.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '0.4rem' }}>
          <button
            type="button"
            className="admin-primary-button"
            onClick={onExportBlueprint}
          >
            Export Site Blueprint (.json) ↓
          </button>

          <label className="admin-secondary-button" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
            Import Blueprint (.json) ↑
            <input
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportBlueprint(file);
                  e.target.value = '';
                }
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
