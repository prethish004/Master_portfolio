import React from 'react';
import { ArrowUpRight, Boxes, FileText, MessageSquare } from 'lucide-react';
import { PortfolioData } from '../data/portfolioData';

interface StaticPortfolioViewProps {
  data: PortfolioData;
  reason?: 'user' | 'reduced-motion' | 'webgl-unavailable';
  onEnter3D: () => void;
  onOpenHire: (goal?: string) => void;
  onOpenCV: () => void;
  onOpenByte: () => void;
}

export const StaticPortfolioView: React.FC<StaticPortfolioViewProps> = ({
  data,
  reason = 'user',
  onEnter3D,
  onOpenHire,
  onOpenCV,
  onOpenByte,
}) => {
  return (
    <main className="static-page-shell">
      <div className="static-container">
        {/* Top Bar */}
        <header className="static-topbar">
          <div className="static-brand">
            <span className="minimal-status-dot" />
            <strong>{data.profile.name}</strong>
            <span className="static-brand-sub">· AI Application Developer</span>
          </div>

          <div className="static-top-actions">
            {reason !== 'webgl-unavailable' && (
              <button type="button" className="ql-btn-ghost" onClick={onEnter3D}>
                <Boxes size={14} />
                Interactive 3D Studio
              </button>
            )}
            <button type="button" className="ql-btn-ghost" onClick={onOpenByte}>
              <MessageSquare size={14} />
              Ask Byte
            </button>
            <button type="button" className="ql-btn-ghost" onClick={onOpenCV}>
              <FileText size={14} />
              1-Page CV
            </button>
            <button type="button" className="ql-btn-primary" onClick={() => onOpenHire()}>
              Hire / B2B <ArrowUpRight size={14} />
            </button>
          </div>
        </header>

        {reason === 'reduced-motion' && (
          <div className="static-notice">
            Static view enabled automatically to respect your system&apos;s reduced-motion
            preference. You can switch to the interactive 3D studio anytime above.
          </div>
        )}
        {reason === 'webgl-unavailable' && (
          <div className="static-notice">
            WebGL is unavailable on this browser or device — displaying the fast, full-content
            static portfolio view.
          </div>
        )}

        {/* 5-Second Executive Hero */}
        <section className="static-hero">
          <div className="cv-status-line">
            <span className="cv-status-dot" />
            <span>AI Application Developer · 4× Published NLP Researcher</span>
          </div>
          <h1 className="static-hero-title">
            Production AI detection engines, multilingual NLP systems, and enterprise RAG
            applications.
          </h1>
          <p className="static-hero-lead">{data.profile.shortBio}</p>
          <div className="static-hero-cta">
            <button type="button" className="ql-btn-primary" onClick={() => onOpenHire()}>
              Hire / B2B Inquiry <ArrowUpRight size={15} />
            </button>
            <a href="#static-projects" className="ql-btn-ghost">
              View Case Studies
            </a>
            <button type="button" className="ql-btn-ghost" onClick={onOpenCV}>
              Printable 1-Page CV
            </button>
          </div>
        </section>

        {/* Case Studies */}
        <section id="static-projects" className="static-section">
          <h2 className="cv-section-title">Selected AI Systems &amp; Case Studies</h2>
          <div className="static-card-grid">
            {data.projects.map((proj) => (
              <article key={proj.id} className="static-card">
                <div className="ql-eyebrow-row">
                  <span className="ql-eyebrow">{proj.code} · {proj.category}</span>
                  {proj.proofUrl && (
                    <a
                      href={proj.proofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="cv-verify-link"
                    >
                      {proj.proofLabel || 'Paper'} <ArrowUpRight size={12} />
                    </a>
                  )}
                </div>
                <h3 className="static-card-title">{proj.title}</h3>
                <div className="static-case-rows">
                  <p>
                    <strong>Problem:</strong> {proj.problem}
                  </p>
                  <p>
                    <strong>Approach:</strong> {proj.architecture}
                  </p>
                  <p>
                    <strong>Result:</strong> {proj.outcome}
                  </p>
                  <p>
                    <strong>My Role:</strong> {proj.role}
                  </p>
                </div>
                <div className="ql-pill-row" style={{ marginTop: 10 }}>
                  {proj.stack.map((s) => (
                    <span key={s} className="ql-neutral-pill">
                      {s}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 4 Verified Publications */}
        <section className="static-section">
          <h2 className="cv-section-title">
            Verified Peer-Reviewed Publications ({data.publications.length})
          </h2>
          <div className="static-card-grid">
            {data.publications.map((pub) => (
              <article key={pub.id} className="static-card">
                <div className="ql-eyebrow-row">
                  <span className="ql-eyebrow">
                    {pub.publisher} · {pub.year}
                  </span>
                  <a href={pub.url} target="_blank" rel="noreferrer" className="cv-verify-link">
                    Verify <ArrowUpRight size={13} />
                  </a>
                </div>
                <h3 className="static-card-title">{pub.title}</h3>
                <p className="cv-entry-text">{pub.summary}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Career & Education */}
        <section className="static-section">
          <h2 className="cv-section-title">Experience &amp; Education</h2>
          <div className="static-card-grid">
            {data.experience.map((exp) => (
              <article key={exp.id} className="static-card">
                <div className="cv-entry-head">
                  <strong>{exp.company}</strong>
                  <span>{exp.period}</span>
                </div>
                <div className="cv-entry-sub">{exp.role}</div>
                <p className="cv-entry-text" style={{ marginTop: 6 }}>
                  {exp.summary}
                </p>
              </article>
            ))}
            <article className="static-card">
              <div className="cv-entry-head">
                <strong>{data.education.institution}</strong>
                <span>{data.education.period}</span>
              </div>
              <div className="cv-entry-sub">{data.education.degree}</div>
              <p className="cv-entry-text" style={{ marginTop: 6 }}>
                {data.education.notes}
              </p>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
};
