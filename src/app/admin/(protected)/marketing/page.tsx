import { getStore } from '@/lib/db';
import ActionForm from '@/components/ActionForm';
import UtmBuilder from '@/components/UtmBuilder';
import { createDiscountAction } from '@/lib/actions';

export const dynamic = 'force-dynamic';

export default async function AdminMarketing() {
  const store = await getStore();
  const [subscribers, discounts, settings] = await Promise.all([
    store.listSubscribers(),
    store.listDiscounts(),
    store.getSettings(),
  ]);
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://coldvice.vercel.app';

  return (
    <div>
      <h1>MARKETING</h1>
      <p className="sub">
        Signup subscribers, discount codes, promotions and Instagram campaign
        links.
      </p>

      <div className="panel">
        <h2>Subscribers ({subscribers.length})</h2>
        {subscribers.length === 0 ? (
          <p style={{ color: 'var(--mut)' }}>
            No signups yet. The popup and registry feed this list.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>EMAIL</th>
                  <th>CODE ISSUED</th>
                  <th>SOURCE</th>
                  <th>SIGNED UP</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td>{s.email}</td>
                    <td className="mono">{s.code}</td>
                    <td>{s.source}</td>
                    <td>{new Date(s.createdAt).toLocaleString('en-GB')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Discount codes</h2>
        <ActionForm
          action={createDiscountAction}
          submitLabel="CREATE CODE"
          successMessage="✓ Discount code created."
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="dc-code">Code</label>
              <input id="dc-code" name="code" type="text" required placeholder="e.g. WELCOME10" />
            </div>
            <div className="field">
              <label htmlFor="dc-percent">Percent off</label>
              <input id="dc-percent" name="percent" type="number" min="1" max="90" defaultValue="20" required />
            </div>
            <div className="field">
              <label htmlFor="dc-expires">Expires (optional)</label>
              <input id="dc-expires" name="expiresAt" type="datetime-local" />
            </div>
          </div>
          <label className="checkrow">
            <input type="checkbox" name="singleUse" defaultChecked />
            Single use per customer
          </label>
        </ActionForm>
        {discounts.length > 0 && (
          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>CODE</th>
                  <th>OFF</th>
                  <th>SINGLE USE</th>
                  <th>USED BY</th>
                  <th>ACTIVE</th>
                  <th>EXPIRES</th>
                </tr>
              </thead>
              <tbody>
                {discounts.map((d) => (
                  <tr key={d.id}>
                    <td className="mono">{d.code}</td>
                    <td>{d.percent}%</td>
                    <td>{d.singleUse ? 'Yes' : 'No'}</td>
                    <td>{d.usedBy.length}</td>
                    <td>{d.active ? 'Yes' : 'No'}</td>
                    <td>{d.expiresAt ? new Date(d.expiresAt).toLocaleString('en-GB') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p style={{ color: 'var(--dim)', fontSize: 12, marginTop: 12 }}>
          Codes are validated at checkout against this list. The signup popup
          issues each subscriber their own unique {settings.promoDiscount}% code.
        </p>
      </div>

      <div className="panel">
        <h2>Instagram campaign links</h2>
        <p style={{ color: 'var(--mut)', fontSize: 14, marginBottom: 14 }}>
          Profile: <a href={settings.instagramProfileUrl} target="_blank" rel="noopener">{settings.instagramProfileUrl}</a>
        </p>
        {settings.instagramCampaignLinks.length > 0 && (
          <div className="table-wrap" style={{ marginBottom: 16 }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>LABEL</th>
                  <th>URL</th>
                </tr>
              </thead>
              <tbody>
                {settings.instagramCampaignLinks.map((l) => (
                  <tr key={l.id}>
                    <td>{l.label}</td>
                    <td className="mono" style={{ wordBreak: 'break-all' }}>{l.url}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h2 style={{ fontSize: 16, marginTop: 8 }}>Build a tracked link</h2>
        <UtmBuilder baseUrl={base} />
        <p style={{ color: 'var(--dim)', fontSize: 12, marginTop: 12 }}>
          Instagram does not allow popups inside its own app — followers tap the
          bio link or a story link sticker and land on the website, where the
          signup popup appears.
        </p>
      </div>
    </div>
  );
}
