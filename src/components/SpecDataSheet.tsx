import React, { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { PortfolioData } from '../data/portfolioData';

interface SpecDataSheetProps {
  data: PortfolioData;
  onChange: (updated: PortfolioData) => void;
  onReset: () => void;
  onSwitchToLab: () => void;
}

export const SpecDataSheet: React.FC<SpecDataSheetProps> = ({
  data,
  onChange,
  onReset,
  onSwitchToLab,
}) => {
  const [copied, setCopied] = useState(false);

  const updateProfileField = <K extends keyof PortfolioData['profile']>(
    key: K,
    value: PortfolioData['profile'][K]
  ) => {
    onChange({
      ...data,
      profile: {
        ...data.profile,
        [key]: value,
      },
    });
  };

  const updateExperienceSummary = (index: number, summary: string) => {
    const next = [...data.experience];
    next[index] = { ...next[index], summary };
    onChange({ ...data, experience: next });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback
    }
  };

  return (
    <main className="lab-container dossier-page">
      <div className="dossier-banner">
        <div>
          <div className="section-kicker" style={{ marginBottom: '6px' }}>
            02 // MASTER PROFILE &amp; TEMP DATA SHEET
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
              fontWeight: 700,
            }}
          >
            Editable Detail Info Sheet — Prethish G. A.
          </h1>
          <p className="section-desc" style={{ marginTop: '6px' }}>
            Fields marked <span className="verified-badge">VERIFIED</span> were confirmed from your
            academic &amp; career record. Fields marked <span className="temp-badge">TEMP</span> are
            placeholders you can edit right here to preview live in the 3D Lab, or send to replace
            permanently in <code>src/data/portfolioData.ts</code>.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={handleCopyJson}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied JSON' : 'Copy Updated Data'}
          </button>
          <button type="button" className="btn-secondary" onClick={onReset}>
            <RotateCcw size={15} />
            Reset Defaults
          </button>
          <button type="button" className="btn-primary" onClick={onSwitchToLab}>
            Preview in 3D Lab -&gt;
          </button>
        </div>
      </div>

      {/* 1. Core Identity & Contact */}
      <section className="dossier-section-card">
        <div className="telemetry-row">
          <span className="mono-index" style={{ color: 'var(--ink-primary)' }}>
            SECTION A // IDENTITY, CONTACT &amp; WHATSAPP HOOK
          </span>
          <span className="temp-badge">PARTIAL TEMP FIELDS</span>
        </div>

        <div className="dossier-grid-2">
          <div className="dark-field">
            <label htmlFor="fld-name">
              Full Name <span className="verified-badge">VERIFIED</span>
            </label>
            <input
              id="fld-name"
              className="dark-input"
              value={data.profile.name}
              onChange={(e) => updateProfileField('name', e.target.value)}
            />
          </div>

          <div className="dark-field">
            <label htmlFor="fld-title">
              Primary Headline <span className="verified-badge">VERIFIED</span>
            </label>
            <input
              id="fld-title"
              className="dark-input"
              value={data.profile.title}
              onChange={(e) => updateProfileField('title', e.target.value)}
            />
          </div>

          <div className="dark-field">
            <label htmlFor="fld-email">
              Business Email <span className="temp-badge">TEMP — REPLACE</span>
            </label>
            <input
              id="fld-email"
              className="dark-input"
              value={data.profile.email}
              onChange={(e) => updateProfileField('email', e.target.value)}
            />
          </div>

          <div className="dark-field">
            <label htmlFor="fld-location">
              City / Location <span className="temp-badge">TEMP — REPLACE</span>
            </label>
            <input
              id="fld-location"
              className="dark-input"
              value={data.profile.location}
              onChange={(e) => updateProfileField('location', e.target.value)}
            />
          </div>

          <div className="dark-field">
            <label htmlFor="fld-wa">
              WhatsApp Number (Add Later, e.g. 919876543210){' '}
              <span className="temp-badge">ADD LATER</span>
            </label>
            <input
              id="fld-wa"
              className="dark-input"
              placeholder="Leave blank for now or enter digits e.g. 919876543210"
              value={data.profile.whatsappNumber}
              onChange={(e) => updateProfileField('whatsappNumber', e.target.value)}
            />
          </div>

          <div className="dark-field">
            <label htmlFor="fld-linkedin">
              LinkedIn URL <span className="temp-badge">TEMP — REPLACE</span>
            </label>
            <input
              id="fld-linkedin"
              className="dark-input"
              value={data.profile.linkedinUrl}
              onChange={(e) => updateProfileField('linkedinUrl', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* 2. Experience & Education */}
      <section className="dossier-section-card">
        <div className="telemetry-row">
          <span className="mono-index" style={{ color: 'var(--ink-primary)' }}>
            SECTION B // EXPERIENCE (VEELEAD SOLUTIONS &amp; KESS) + AIDS EDUCATION
          </span>
          <span className="verified-badge">COMPANIES &amp; DATES VERIFIED</span>
        </div>

        <div className="dossier-grid-2">
          {data.experience.map((exp, idx) => (
            <div key={exp.id} className="dark-field">
              <label htmlFor={`exp-${exp.id}`}>
                {exp.company} ({exp.period}) <span className="temp-badge">TEMP ROLE SUMMARY</span>
              </label>
              <textarea
                id={`exp-${exp.id}`}
                className="probe-textarea"
                style={{ minHeight: '96px' }}
                value={exp.summary}
                onChange={(e) => updateExperienceSummary(idx, e.target.value)}
              />
            </div>
          ))}
        </div>

        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--line-grid)' }}>
          <div className="mono-index" style={{ marginBottom: '6px' }}>
            EDUCATION RECORD <span className="verified-badge">VERIFIED</span>
          </div>
          <p style={{ fontSize: '0.95rem', color: 'var(--ink-primary)', fontWeight: 600 }}>
            {data.education.degree} — {data.education.institution} ({data.education.period})
          </p>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: '4px' }}>
            {data.education.notes}
          </p>
        </div>
      </section>

      {/* 3. Confirmed Research Papers */}
      <section className="dossier-section-card">
        <div className="telemetry-row">
          <span className="mono-index" style={{ color: 'var(--ink-primary)' }}>
            SECTION C // 4 CONFIRMED RESEARCH PUBLICATIONS (FOUND BY NAME SEARCH)
          </span>
          <span className="verified-badge">ALL 4 VERIFIED ONLINE</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
          {data.publications.map((pub) => (
            <div
              key={pub.id}
              style={{
                padding: '14px',
                border: '1px solid var(--line-grid)',
                background: 'var(--bg-obsidian)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                <span className="mono-index" style={{ color: 'var(--accent-orange)' }}>
                  {pub.code} // {pub.publisher}
                </span>
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-index"
                  style={{ color: 'var(--status-lime)' }}
                >
                  OPEN SOURCE RECORD -&gt;
                </a>
              </div>
              <div style={{ fontWeight: 600, marginTop: '6px' }}>{pub.title}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '4px' }}>
                Authors: {pub.authors}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
