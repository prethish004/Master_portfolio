import React, { useState } from 'react';
import { ArrowUpRight, Boxes, Download, Mail, Printer, SlidersHorizontal } from 'lucide-react';
import { PortfolioData } from '../data/portfolioData';
import { downloadExecutiveCvPdf } from '../utils/cvPdf';

interface ExecutiveCVPageProps {
  data: PortfolioData;
  onReturnTo3D: () => void;
  onSelectHireIn3D: (serviceTitle?: string) => void;
  onOpenOwnerEditor: () => void;
}

const TECHNICAL_SKILLS: { group: string; items: string }[] = [
  {
    group: 'LLMs & Agentic AI',
    items: 'Claude, Gemini, CrewAI, LangChain, LlamaIndex (RAG), Tool-Calling, Evals',
  },
  {
    group: 'NLP & Multimodal ML',
    items: 'PyTorch, XLM-RoBERTa-Large, mBERT, Hugging Face, CNN, MFCC / Librosa, Voice Cloning',
  },
  {
    group: 'Backend & Cloud',
    items: 'Python, FastAPI, Streamlit, FFmpeg, Docker, AWS, Azure, Vercel, Selenium',
  },
  {
    group: 'Frontend & Systems',
    items: 'React, TypeScript, Vite, Three.js, REST APIs, Git / GitHub (40 public repos)',
  },
];

export const ExecutiveCVPage: React.FC<ExecutiveCVPageProps> = ({
  data,
  onReturnTo3D,
  onSelectHireIn3D,
  onOpenOwnerEditor,
}) => {
  // Security: Owner Edit Mode is strictly disabled in production builds (dev-only)
  const allowOwnerEditor = import.meta.env.DEV;
  const [cvAudience, setCvAudience] = useState<'fulltime' | 'b2b'>('fulltime');

  return (
    <main className="cv-page-shell">
      <div className="cv-sheet">
        {/* Executive Header */}
        <header className="cv-header">
          <div>
            <div className="cv-status-line">
              <span className="cv-status-dot" />
              <span>
                {cvAudience === 'fulltime'
                  ? 'Open to Full-Time AI Engineering Roles · Applied NLP & Production LLM Systems'
                  : 'Available for Freelance AI Builds & Official B2B Engineering Contracts'}
              </span>
            </div>
            <h1 className="cv-name">{data.profile.name}</h1>
            <p className="cv-headline">{data.profile.title}</p>
            <p className="cv-meta-line">{data.profile.location}</p>

            {/* Clickable & Print-Safe Contact & Verification Links */}
            <div className="cv-contact-bar">
              <a href={`mailto:${data.profile.email}`}>{data.profile.email}</a>
              <span>·</span>
              <a href={data.profile.githubUrl} target="_blank" rel="noreferrer">
                github.com/prethish004
              </a>
              <span>·</span>
              <a href={data.profile.linkedinUrl} target="_blank" rel="noreferrer">
                linkedin.com/in/prethish-ga
              </a>
              <span>·</span>
              <a href={data.profile.scholarUrl} target="_blank" rel="noreferrer">
                ACL Anthology (4 Papers)
              </a>
            </div>
          </div>

          <div className="cv-header-right no-print">
            <div className="cv-audience-switch" role="tablist" aria-label="CV framing mode">
              <button
                type="button"
                role="tab"
                aria-selected={cvAudience === 'fulltime'}
                className={cvAudience === 'fulltime' ? 'active' : ''}
                onClick={() => setCvAudience('fulltime')}
              >
                Full-Time AI Role
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={cvAudience === 'b2b'}
                className={cvAudience === 'b2b' ? 'active' : ''}
                onClick={() => setCvAudience('b2b')}
              >
                Freelance / B2B
              </button>
            </div>

            <div className="cv-header-actions">
              <button type="button" className="ql-btn-ghost" onClick={onReturnTo3D}>
                <Boxes size={15} />
                Interactive 3D Studio
              </button>
              <button
                type="button"
                className="ql-btn-ghost"
                onClick={() => downloadExecutiveCvPdf(data, cvAudience)}
              >
                <Download size={15} />
                Download CV (PDF)
              </button>
              <button type="button" className="ql-btn-ghost" onClick={() => window.print()}>
                <Printer size={15} />
                Print
              </button>
              <button type="button" className="ql-btn-primary" onClick={() => onSelectHireIn3D()}>
                <Mail size={15} />
                {cvAudience === 'fulltime' ? 'Contact / Interview' : 'Hire / B2B Inquiry'}
              </button>
            </div>
          </div>
        </header>

        {/* Executive Summary */}
        <section className="cv-section">
          <p className="cv-summary-lead">{data.profile.shortBio}</p>
        </section>

        {/* Clean 2-Column Executive Layout */}
        <div className="cv-two-col">
          {/* Left Column: Experience, Education, Technical Skills (+ Optional B2B) */}
          <div className="cv-col-left">
            <section className="cv-block">
              <h2 className="cv-section-title">Experience</h2>
              <div className="cv-stack">
                {data.experience.map((exp) => (
                  <article key={exp.id} className="cv-entry">
                    <div className="cv-entry-head">
                      <strong>{exp.company}</strong>
                      <span>{exp.period}</span>
                    </div>
                    <div className="cv-entry-sub">{exp.role}</div>
                    <p className="cv-entry-text">{exp.summary}</p>
                    <ul className="cv-bullet-list">
                      {exp.highlights.slice(0, 2).map((hl, i) => (
                        <li key={i}>{hl}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>

            <section className="cv-block">
              <h2 className="cv-section-title">Education</h2>
              <article className="cv-entry">
                <div className="cv-entry-head">
                  <strong>{data.education.institution}</strong>
                  <span>{data.education.period}</span>
                </div>
                <div className="cv-entry-sub">{data.education.degree}</div>
                <p className="cv-entry-text">{data.education.notes}</p>
              </article>
            </section>

            <section className="cv-block">
              <h2 className="cv-section-title">Technical Skills</h2>
              <div className="cv-skills-grid">
                {TECHNICAL_SKILLS.map((row) => (
                  <div key={row.group} className="cv-skill-row">
                    <strong>{row.group}:</strong> <span>{row.items}</span>
                  </div>
                ))}
              </div>
            </section>

            {cvAudience === 'b2b' && (
              <section className="cv-block">
                <h2 className="cv-section-title">Commissioning &amp; B2B Services</h2>
                <div className="cv-stack">
                  {data.services.map((srv) => (
                    <div key={srv.id} className="cv-service-item">
                      <div className="cv-entry-head">
                        <strong>{srv.title}</strong>
                        <span>{srv.timeline}</span>
                      </div>
                      <p className="cv-entry-text">{srv.idealFor}</p>
                      <button
                        type="button"
                        className="ql-text-link no-print"
                        style={{ marginTop: '6px' }}
                        onClick={() => onSelectHireIn3D(srv.title)}
                      >
                        Inquire About This Track -&gt;
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Selected Systems & 4 Peer-Reviewed Publications */}
          <div className="cv-col-right">
            <section className="cv-block">
              <h2 className="cv-section-title">Selected AI Systems</h2>
              <div className="cv-stack">
                {data.projects.map((proj) => (
                  <article key={proj.id} className="cv-entry">
                    <div className="cv-entry-title-row">
                      <strong>{proj.title}</strong>
                      {proj.demoLink && (
                        <a
                          href={proj.demoLink}
                          target="_blank"
                          rel="noreferrer"
                          className="cv-verify-link"
                        >
                          Repo <ArrowUpRight size={12} />
                        </a>
                      )}
                    </div>
                    <div className="cv-entry-sub">{proj.stack.slice(0, 4).join(' · ')}</div>
                    <p className="cv-entry-text">{proj.outcome}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="cv-block">
              <h2 className="cv-section-title">
                Peer-Reviewed Publications ({data.publications.length})
              </h2>
              <div className="cv-stack">
                {data.publications.map((pub) => (
                  <article key={pub.id} className="cv-entry">
                    <div className="cv-entry-head">
                      <strong>{pub.title}</strong>
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noreferrer"
                        className="cv-verify-link"
                      >
                        Verify <ArrowUpRight size={13} />
                      </a>
                    </div>
                    <div className="cv-entry-sub">
                      {pub.publisher} · {pub.year}
                    </div>
                    <p className="cv-entry-text">{pub.summary}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Subtle Owner Footer (Suggestion #5: Public sees clean CV; Owner can click subtle button to edit temp data) */}
        <footer className="cv-footer no-print">
          <div className="cv-footer-links">
            <a href={data.profile.scholarUrl} target="_blank" rel="noreferrer">
              ACL Anthology Profile
            </a>
            <span>·</span>
            <a href={data.profile.githubUrl} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <span>·</span>
            <a href={data.profile.linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>

          {allowOwnerEditor && (
            <button
              type="button"
              className="cv-owner-btn"
              onClick={onOpenOwnerEditor}
              title="Local Development Only: Edit placeholder fields"
            >
              <SlidersHorizontal size={13} />
              <span>Owner: Edit Temp Data (Dev Only)</span>
            </button>
          )}
        </footer>
      </div>
    </main>
  );
};
