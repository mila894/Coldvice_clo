import { promises as fs } from 'fs';
import path from 'path';
import { getStore, storeBackend } from '@/lib/db';
import ActionForm from '@/components/ActionForm';
import ImageUpload from '@/components/ImageUpload';
import { updateSettingsAction } from '@/lib/actions';
import { DeleteUploadButton } from '@/components/AdminButtons';

export const dynamic = 'force-dynamic';

export default async function AdminSettings() {
  const store = await getStore();
  const settings = await store.getSettings();
  const backend = storeBackend();

  let uploads: string[] = [];
  try {
    const dir = path.join(process.cwd(), 'public', 'uploads');
    uploads = (await fs.readdir(dir)).filter((f) => !f.startsWith('.'));
  } catch {
    uploads = [];
  }

  return (
    <div>
      <h1>SETTINGS</h1>
      <p className="sub">
        Store settings, popup controls, admin permissions, security and image
        management.
      </p>

      <div className="panel">
        <h2>Store</h2>
        <ActionForm
          action={updateSettingsAction}
          submitLabel="SAVE SETTINGS"
          successMessage="✓ Settings saved."
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="st-ship">Free shipping above (£)</label>
              <input
                id="st-ship"
                name="freeShippingThreshold"
                type="number"
                min="0"
                step="1"
                defaultValue={settings.freeShippingThreshold}
              />
            </div>
            <div className="field">
              <label htmlFor="st-low">Low-stock threshold (units)</label>
              <input
                id="st-low"
                name="lowStockThreshold"
                type="number"
                min="0"
                step="1"
                defaultValue={settings.lowStockThreshold}
              />
            </div>
            <div className="field">
              <label htmlFor="st-promo">Promo code</label>
              <input id="st-promo" name="promoCode" type="text" defaultValue={settings.promoCode} />
            </div>
            <div className="field">
              <label htmlFor="st-disc">Promo discount (%)</label>
              <input
                id="st-disc"
                name="promoDiscount"
                type="number"
                min="0"
                max="90"
                step="1"
                defaultValue={settings.promoDiscount}
              />
            </div>
          </div>
          <label className="checkrow">
            <input type="checkbox" name="prelaunch" defaultChecked={settings.prelaunch} />
            Pre-launch mode (checkout paused, “Notify me” buttons)
          </label>

          <h2 style={{ fontSize: 16, margin: '24px 0 14px' }}>Signup popup</h2>
          <label className="checkrow">
            <input type="checkbox" name="popupEnabled" defaultChecked={settings.popup.enabled} />
            Popup enabled
          </label>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="st-delay">Show after (seconds)</label>
              <input
                id="st-delay"
                name="popupDelay"
                type="number"
                min="0"
                step="1"
                defaultValue={settings.popup.delaySeconds}
              />
            </div>
            <div className="field">
              <label htmlFor="st-freq">Show again after (days)</label>
              <input
                id="st-freq"
                name="popupFrequency"
                type="number"
                min="1"
                step="1"
                defaultValue={settings.popup.frequencyDays}
              />
            </div>
          </div>

          <h2 style={{ fontSize: 16, margin: '24px 0 14px' }}>Instagram</h2>
          <div className="field">
            <label htmlFor="st-ig">Profile URL</label>
            <input
              id="st-ig"
              name="instagramProfileUrl"
              type="url"
              defaultValue={settings.instagramProfileUrl}
            />
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="st-cl">Add campaign link — label</label>
              <input id="st-cl" name="campaignLabel" type="text" placeholder="e.g. Drop 004 launch" />
            </div>
            <div className="field">
              <label htmlFor="st-cu">Add campaign link — URL</label>
              <input id="st-cu" name="campaignUrl" type="url" placeholder="https://coldvice.vercel.app/?utm_..." />
            </div>
          </div>
        </ActionForm>
      </div>

      <div className="panel">
        <h2>Website status</h2>
        <p style={{ color: 'var(--mut)', lineHeight: 1.7 }}>
          Data backend:{' '}
          <b style={{ color: backend === 'postgres' ? 'var(--frost)' : 'var(--amber)' }}>
            {backend === 'postgres' ? 'Vercel Postgres' : 'Local file (dev only)'}
          </b>
          <br />
          Mode: {settings.prelaunch ? 'Pre-launch (checkout paused)' : 'Live (checkout open)'}
          <br />
          Contact email on the site: concierge@coldvice.com — note: this mailbox
          does not exist yet (a test email bounced on 2 Dec 2026). Create the
          mailbox before customers use it.
        </p>
      </div>

      <div className="panel">
        <h2>Admin permissions &amp; security</h2>
        <p style={{ color: 'var(--mut)', lineHeight: 1.7 }}>
          One owner account (role: owner). Admin credentials live only in
          environment variables — never in code, never in the browser. Sessions
          are signed JWTs in httpOnly cookies (12 hours). Login is rate-limited.
          All admin actions verify the session server-side. Role-based
          permissions for extra staff can be added later if needed.
        </p>
      </div>

      <div className="panel">
        <h2>Image management</h2>
        <p style={{ color: 'var(--mut)', marginBottom: 14, lineHeight: 1.7 }}>
          Product photography comes only from admin uploads — no stock, model or
          AI images. Uploads live in <span className="mono">/public/uploads</span>.
          On Vercel the filesystem is ephemeral: for production, image storage
          should move to Vercel Blob (free tier, not provisioned yet — see README).
        </p>
        <ImageUpload textareaId="settings-images" />
        <textarea id="settings-images" style={{ display: 'none' }} readOnly />
        {uploads.length === 0 ? (
          <p style={{ color: 'var(--mut)', marginTop: 14 }}>No uploaded images yet.</p>
        ) : (
          <div className="table-wrap" style={{ marginTop: 16 }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>FILE</th>
                  <th>URL</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {uploads.map((f) => (
                  <tr key={f}>
                    <td>{f}</td>
                    <td className="mono">/uploads/{f}</td>
                    <td>
                      <a className="btn ghost small" href={`/uploads/${f}`} target="_blank" rel="noopener">
                        VIEW
                      </a>{' '}
                      <DeleteUploadButton filename={f} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
