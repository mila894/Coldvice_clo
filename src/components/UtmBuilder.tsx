'use client';

import { useState } from 'react';

/** Builds an Instagram campaign link with UTM tracking. */
export default function UtmBuilder({ baseUrl }: { baseUrl: string }) {
  const [campaign, setCampaign] = useState('');
  const [medium, setMedium] = useState('social');
  const url = campaign
    ? `${baseUrl}?utm_source=instagram&utm_medium=${encodeURIComponent(medium)}&utm_campaign=${encodeURIComponent(campaign)}`
    : '';
  return (
    <div>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="utm-campaign">Campaign name</label>
          <input
            id="utm-campaign"
            type="text"
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            placeholder="e.g. drop-004-launch"
          />
        </div>
        <div className="field">
          <label htmlFor="utm-medium">Medium</label>
          <input
            id="utm-medium"
            type="text"
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
          />
        </div>
      </div>
      {url && (
        <p className="mono" style={{ fontSize: 12, wordBreak: 'break-all', color: 'var(--frost)' }}>
          {url}
        </p>
      )}
      <p className="hint" style={{ color: 'var(--dim)', fontSize: 12, marginTop: 8 }}>
        Copy this link into your Instagram bio, story link sticker or post. Save
        it in Settings so it lives with the other campaign links.
      </p>
    </div>
  );
}
