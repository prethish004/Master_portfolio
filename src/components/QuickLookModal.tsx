import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Mail,
  MessageSquare,
  X,
} from 'lucide-react';
import { PortfolioData } from '../data/portfolioData';
import { LAB_STATIONS, StationId } from './WalkableLabWorld';
import { LiveSignalProbe } from './LiveSignalProbe';
import { studioSound } from '../utils/soundFx';

interface QuickLookModalProps {
  open: boolean;
  activeStation: StationId;
  data: PortfolioData;
  preselectedGoal: string;
  onPreselectedGoalChange: (goal: string) => void;
  onSelectStation: (station: StationId) => void;
  onClose: () => void;
  onOpenExecutiveCV: (openEditor?: boolean) => void;
}

export const QuickLookModal: React.FC<QuickLookModalProps> = ({
  open,
  activeStation,
  data,
  preselectedGoal,
  onPreselectedGoalChange,
  onSelectStation,
  onClose,
  onOpenExecutiveCV,
}) => {
  const [deskView, setDeskView] = useState<'summary' | 'probe'>('summary');
  const [projectIdx, setProjectIdx] = useState(0);
  const [paperIdx, setPaperIdx] = useState(0);
  const [careerIdx, setCareerIdx] = useState(0);
  const [selectedServiceId, setSelectedServiceId] = useState(data.services[0].id);

  // Suggestion #4: Progressive Disclosure (Collapsed by default for 3-second executive scan)
  const [techExpanded, setTechExpanded] = useState(false);

  // Brief composer fields
  const [clientName, setClientName] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [briefCopied, setBriefCopied] = useState(false);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        studioSound.playHover();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  // Collapse progressive-disclosure drawer smoothly when switching items/stations
  useEffect(() => {
    setTechExpanded(false);
  }, [activeStation, projectIdx, paperIdx, careerIdx]);

  const selectedService = useMemo(
    () => data.services.find((s) => s.id === selectedServiceId) || data.services[0],
    [data.services, selectedServiceId]
  );

  const clientType =
    selectedService.audience === 'OFFICIAL BUSINESS'
      ? 'Official Business B2B'
      : 'Freelance Project';

  const composedBrief = useMemo(() => {
    const sender = clientName.trim() || '[Your Name]';
    const org = clientCompany.trim() ? ` (${clientCompany.trim()})` : '';
    const scope =
      preselectedGoal.trim() ||
      'Interested in discussing scope, timeline, and milestones for an AI application.';
    return [
      `Inquiry: ${clientType}`,
      `To: ${data.profile.name}`,
      `From: ${sender}${org}`,
      `Track: ${selectedService.title}`,
      `Brief: ${scope}`,
    ].join('\n');
  }, [clientName, clientCompany, clientType, data.profile.name, preselectedGoal, selectedService]);

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(composedBrief);
      studioSound.playSelect();
      setBriefCopied(true);
      setTimeout(() => setBriefCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  if (!open) return null;

  const currentProject = data.projects[projectIdx] || data.projects[0];
  const currentPaper = data.publications[paperIdx] || data.publications[0];
  const cleanWhatsAppDigits = data.profile.whatsappNumber.replace(/[^0-9]/g, '');
  const whatsAppHref = cleanWhatsAppDigits
    ? `https://wa.me/${cleanWhatsAppDigits}?text=${encodeURIComponent(composedBrief)}`
    : undefined;
  const mailtoHref = `mailto:${data.profile.email}?subject=${encodeURIComponent(
    `[${clientType}] ${selectedService.title}`
  )}&body=${encodeURIComponent(composedBrief)}`;

  return (
    <div
      className="ql-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          studioSound.playHover();
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Station Quick-Look Sheet"
    >
      <div className="ql-sheet">
        {/* Top Minimal Station Bar + ESC Close */}
        <header className="ql-header">
          <div className="ql-station-tabs" role="tablist" aria-label="Studio stations">
            {LAB_STATIONS.map((st) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={activeStation === st.id}
                className={`ql-station-tab ${activeStation === st.id ? 'active' : ''}`}
                onClick={() => {
                  studioSound.playSelect();
                  onSelectStation(st.id);
                }}
              >
                <span className="ql-tab-num">{st.code}</span>
                <span>{st.tabLabel}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="ql-close-btn"
            onClick={() => {
              studioSound.playHover();
              onClose();
            }}
            aria-label="Close Quick-Look sheet"
          >
            <span className="ql-esc-kbd">ESC</span>
            <X size={15} />
          </button>
        </header>

        {/* Wide 2-Column Body (Suggestion #3 + #4 + #6) */}
        <div className="ql-columns" key={activeStation}>
          {/* ===============================================================
              LEFT SIDEBAR COLUMN (34%): CLEAN CONTEXTUAL INDEX LIST
              =============================================================== */}
          <nav className="ql-sidebar" aria-label="Section items">
            {activeStation === 'desk' && (
              <>
                <div className="ql-sidebar-heading">Workstation</div>
                <button
                  type="button"
                  className={`ql-list-item ${deskView === 'summary' ? 'active' : ''}`}
                  onClick={() => setDeskView('summary')}
                >
                  <span className="ql-item-num">01</span>
                  <span className="ql-item-label">Executive Profile</span>
                </button>
                <button
                  type="button"
                  className={`ql-list-item ${deskView === 'probe' ? 'active' : ''}`}
                  onClick={() => setDeskView('probe')}
                >
                  <span className="ql-item-num">02</span>
                  <span className="ql-item-label">Live AI Signal Probe</span>
                </button>
                <div className="ql-sidebar-foot">
                  <button
                    type="button"
                    className="ql-text-link"
                    onClick={() => onOpenExecutiveCV(false)}
                  >
                    Open Full 1-Page CV -&gt;
                  </button>
                </div>
              </>
            )}

            {activeStation === 'systems' && (
              <>
                <div className="ql-sidebar-heading">Selected Systems ({data.projects.length})</div>
                {data.projects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`ql-list-item ${projectIdx === idx ? 'active' : ''}`}
                    onClick={() => {
                      studioSound.playHover();
                      setProjectIdx(idx);
                    }}
                  >
                    <span className="ql-item-num">0{idx + 1}</span>
                    <span className="ql-item-label">{p.title}</span>
                  </button>
                ))}
              </>
            )}

            {activeStation === 'research' && (
              <>
                <div className="ql-sidebar-heading">
                  Peer-Reviewed Papers ({data.publications.length})
                </div>
                {data.publications.map((pub, idx) => (
                  <button
                    key={pub.id}
                    type="button"
                    className={`ql-list-item ${paperIdx === idx ? 'active' : ''}`}
                    onClick={() => {
                      studioSound.playHover();
                      setPaperIdx(idx);
                    }}
                  >
                    <span className="ql-item-num">0{idx + 1}</span>
                    <span className="ql-item-label">
                      {idx === 0
                        ? 'AI Content Detection (NAACL)'
                        : idx === 1
                        ? 'Multimodal Hate Speech'
                        : idx === 2
                        ? 'Depression Detection (LT-EDI)'
                        : idx === 3
                        ? 'News Event Categorization'
                        : pub.title}
                    </span>
                  </button>
                ))}
              </>
            )}

            {activeStation === 'chronology' && (
              <>
                <div className="ql-sidebar-heading">Experience &amp; Degree</div>
                {data.experience.map((exp, idx) => (
                  <button
                    key={exp.id}
                    type="button"
                    className={`ql-list-item ${careerIdx === idx ? 'active' : ''}`}
                    onClick={() => setCareerIdx(idx)}
                  >
                    <span className="ql-item-num">0{idx + 1}</span>
                    <span className="ql-item-label">
                      {exp.company.includes('KESS')
                        ? 'KESS (1 Year)'
                        : `${exp.company}${idx === 0 ? ' (Now)' : ''}`}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  className={`ql-list-item ${careerIdx === data.experience.length ? 'active' : ''}`}
                  onClick={() => setCareerIdx(data.experience.length)}
                >
                  <span className="ql-item-num">0{data.experience.length + 1}</span>
                  <span className="ql-item-label">B.Tech AIDS (2021–25)</span>
                </button>
              </>
            )}

            {activeStation === 'commission' && (
              <>
                <div className="ql-sidebar-heading">Engagement Tracks</div>
                {data.services.map((srv, idx) => (
                  <button
                    key={srv.id}
                    type="button"
                    className={`ql-list-item ${selectedServiceId === srv.id ? 'active' : ''}`}
                    onClick={() => {
                      studioSound.playHover();
                      setSelectedServiceId(srv.id);
                    }}
                  >
                    <span className="ql-item-num">0{idx + 1}</span>
                    <span className="ql-item-label">{srv.title}</span>
                  </button>
                ))}
              </>
            )}
          </nav>

          {/* ===============================================================
              RIGHT DETAIL COLUMN (66%): CALM EXECUTIVE SCAN + EXPANDABLE SPECS
              =============================================================== */}
          <div className="ql-content">
            {/* STATION 01: DESK */}
            {activeStation === 'desk' &&
              (deskView === 'summary' ? (
                <div className="ql-pane-inner">
                  <div className="ql-body-group">
                    <div className="ql-eyebrow">Open to Full-Time AI Roles · Freelance &amp; B2B</div>
                    <h2 className="ql-title">{data.profile.name}</h2>
                    <p className="ql-subtitle">{data.profile.title}</p>
                    <p className="ql-prose">{data.profile.shortBio}</p>

                    <div className="ql-pill-row">
                      <span className="ql-neutral-pill">Veelead Solutions (Apr 2026–Present)</span>
                      <span className="ql-neutral-pill">KESS (1 Year Tenure)</span>
                      <span className="ql-neutral-pill">B.Tech AIDS · KEC (2021–2025)</span>
                      <span className="ql-neutral-pill">NAACL 2025 (0.93 F1 · Rank #3)</span>
                      <span className="ql-neutral-pill">40 Repos · github/prethish004</span>
                    </div>

                    {/* Progressive Disclosure for Core Capabilities */}
                    <div className="ql-disclosure-box">
                      <button
                        type="button"
                        className="ql-disclosure-trigger"
                        onClick={() => setTechExpanded((v) => !v)}
                      >
                        <span>
                          {techExpanded
                            ? 'Hide Technical Stack & Capabilities'
                            : 'View Technical Stack & Capabilities'}
                        </span>
                        {techExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>

                      {techExpanded && (
                        <div className="ql-disclosure-body">
                          <div className="ql-pill-row">
                            {[
                              'Python & FastAPI',
                              'PyTorch & Transformers',
                              'XLM-RoBERTa / BERT',
                              'LLM & RAG Pipelines',
                              'AI Content Detection',
                              'Multilingual Sentiment',
                              'React & TypeScript',
                              'Docker & SQL',
                            ].map((skill) => (
                              <span key={skill} className="ql-neutral-pill">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <footer className="ql-footer">
                    <button
                      type="button"
                      className="ql-btn-ghost"
                      onClick={() => setDeskView('probe')}
                    >
                      Test Live AI Probe
                    </button>
                    <button
                      type="button"
                      className="ql-btn-primary"
                      onClick={() => onSelectStation('commission')}
                    >
                      Hire / Commission Project <ArrowUpRight size={15} />
                    </button>
                  </footer>
                </div>
              ) : (
                <div className="ql-pane-inner">
                  <div className="ql-body-group">
                    <div className="ql-eyebrow">Interactive Workstation Demo</div>
                    <h2 className="ql-title" style={{ fontSize: '1.35rem' }}>
                      Live Stylometry &amp; Sentiment Probe
                    </h2>
                    <LiveSignalProbe
                      onTriggerPulse={() => studioSound.playHover()}
                      onRequestCustomApi={() => onSelectStation('commission')}
                    />
                  </div>
                </div>
              ))}

            {/* STATION 02: PROJECTS */}
            {activeStation === 'systems' && (
              <div className="ql-pane-inner" key={currentProject.id}>
                <div className="ql-body-group">
                  <div className="ql-eyebrow-row">
                    <span className="ql-eyebrow">
                      0{projectIdx + 1} / 0{data.projects.length} · {currentProject.category}
                    </span>
                    {currentProject.isTemp && (
                      <span className="ql-subtle-note">Placeholder Metrics</span>
                    )}
                  </div>

                  <h2 className="ql-title">{currentProject.title}</h2>
                  <p className="ql-prose">{currentProject.outcome}</p>

                  <div className="ql-spec-grid" style={{ marginTop: 4 }}>
                    <div>
                      <div className="ql-spec-label">Problem</div>
                      <p className="ql-spec-text">{currentProject.problem}</p>
                    </div>
                    <div>
                      <div className="ql-spec-label">My Role</div>
                      <p className="ql-spec-text">{currentProject.role}</p>
                    </div>
                  </div>

                  {/* 3-Second Scan Tech Pills */}
                  <div className="ql-pill-row">
                    {currentProject.stack.map((tech) => (
                      <span key={tech} className="ql-neutral-pill">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Suggestion #4: Progressive Disclosure for Pipeline Diagram & Approach */}
                  <div className="ql-disclosure-box">
                    <button
                      type="button"
                      className="ql-disclosure-trigger"
                      onClick={() => setTechExpanded((v) => !v)}
                    >
                      <span>
                        {techExpanded
                          ? 'Hide Technical Approach & Pipeline'
                          : 'View Technical Approach & Pipeline'}
                      </span>
                      {techExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>

                    {techExpanded && (
                      <div className="ql-disclosure-body">
                        <div className="ql-flow-row">
                          {currentProject.flowSteps.map((step) => (
                            <div key={step.stage} className="ql-flow-step">
                              <span className="ql-flow-stage">{step.stage}</span>
                              <strong>{step.title}</strong>
                              <span>{step.detail}</span>
                            </div>
                          ))}
                        </div>

                        <div>
                          <div className="ql-spec-label">Approach &amp; Architecture</div>
                          <p className="ql-spec-text">{currentProject.architecture}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <footer className="ql-footer ql-footer-wrap">
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {currentProject.proofUrl ? (
                      <a
                        href={currentProject.proofUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="ql-btn-ghost"
                      >
                        {currentProject.proofLabel || 'Verify Paper'} <ArrowUpRight size={14} />
                      </a>
                    ) : (
                      <span className="ql-subtle-note">
                        Custom API or full-stack deployment ready
                      </span>
                    )}
                    {currentProject.demoLink &&
                      currentProject.demoLink !== currentProject.proofUrl && (
                        <a
                          href={currentProject.demoLink}
                          target="_blank"
                          rel="noreferrer"
                          className="ql-btn-ghost"
                        >
                          Source Repo <ArrowUpRight size={14} />
                        </a>
                      )}
                  </div>
                  <button
                    type="button"
                    className="ql-btn-primary"
                    onClick={() => {
                      onPreselectedGoalChange(
                        `Interested in building a system similar to: ${currentProject.title}`
                      );
                      onSelectStation('commission');
                    }}
                  >
                    Commission Similar System <ArrowUpRight size={15} />
                  </button>
                </footer>
              </div>
            )}

            {/* STATION 03: 4 VERIFIED PAPERS */}
            {activeStation === 'research' && (
              <div className="ql-pane-inner" key={currentPaper.id}>
                <div className="ql-body-group">
                  <div className="ql-eyebrow-row">
                    <span className="ql-eyebrow">
                      {currentPaper.publisher} · {currentPaper.year}
                    </span>
                    <span className="ql-subtle-note">Peer-Reviewed</span>
                  </div>

                  <h2 className="ql-title" style={{ fontSize: '1.35rem' }}>
                    {currentPaper.title}
                  </h2>
                  <p className="ql-prose">{currentPaper.summary}</p>

                  <div className="ql-pill-row">
                    <span className="ql-neutral-pill">{currentPaper.code}</span>
                    <span className="ql-neutral-pill">Prethish G. A. (Co-Author)</span>
                  </div>

                  <div className="ql-disclosure-box">
                    <button
                      type="button"
                      className="ql-disclosure-trigger"
                      onClick={() => setTechExpanded((v) => !v)}
                    >
                      <span>
                        {techExpanded
                          ? 'Hide Venue & Full Author List'
                          : 'View Venue & Full Author List'}
                      </span>
                      {techExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>

                    {techExpanded && (
                      <div className="ql-disclosure-body">
                        <div className="ql-spec-label">Proceedings / Journal</div>
                        <p className="ql-spec-text" style={{ marginBottom: '10px' }}>
                          {currentPaper.venue}
                        </p>
                        <div className="ql-spec-label">Co-Authors</div>
                        <p className="ql-spec-text">{currentPaper.authors}</p>
                      </div>
                    )}
                  </div>
                </div>

                <footer className="ql-footer">
                  <span className="ql-subtle-note">Indexed in {currentPaper.publisher}</span>
                  <a
                    href={currentPaper.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ql-btn-primary"
                  >
                    Verify Publication <ArrowUpRight size={15} />
                  </a>
                </footer>
              </div>
            )}

            {/* STATION 04: CAREER & AIDS EDUCATION */}
            {activeStation === 'chronology' && (
              <div className="ql-pane-inner" key={careerIdx}>
                {careerIdx < data.experience.length ? (
                  (() => {
                    const exp = data.experience[careerIdx];
                    return (
                      <>
                        <div className="ql-body-group">
                          <div className="ql-eyebrow-row">
                            <span className="ql-eyebrow">{exp.period}</span>
                            <span className="ql-subtle-note">{exp.status}</span>
                          </div>
                          <h2 className="ql-title">{exp.company}</h2>
                          <p className="ql-subtitle">{exp.role}</p>
                          <p className="ql-prose">{exp.summary}</p>

                          <div className="ql-pill-row">
                            {exp.stack.map((s) => (
                              <span key={s} className="ql-neutral-pill">
                                {s}
                              </span>
                            ))}
                          </div>

                          <div className="ql-disclosure-box">
                            <button
                              type="button"
                              className="ql-disclosure-trigger"
                              onClick={() => setTechExpanded((v) => !v)}
                            >
                              <span>
                                {techExpanded
                                  ? 'Hide Key Engineering Highlights'
                                  : 'View Key Engineering Highlights'}
                              </span>
                              {techExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                            </button>
                            {techExpanded && (
                              <div className="ql-disclosure-body">
                                <ul className="ql-clean-list">
                                  {exp.highlights.map((h, i) => (
                                    <li key={i}>{h}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>

                        <footer className="ql-footer">
                          <button
                            type="button"
                            className="ql-btn-ghost"
                            onClick={() => onOpenExecutiveCV(false)}
                          >
                            View Full 1-Page CV
                          </button>
                          <button
                            type="button"
                            className="ql-btn-primary"
                            onClick={() => onSelectStation('commission')}
                          >
                            Discuss a Role or Project <ArrowUpRight size={15} />
                          </button>
                        </footer>
                      </>
                    );
                  })()
                ) : (
                  <>
                    <div className="ql-body-group">
                      <div className="ql-eyebrow">{data.education.period} · Verified Degree</div>
                      <h2 className="ql-title">{data.education.degree}</h2>
                      <p className="ql-subtitle">{data.education.institution}</p>
                      <p className="ql-prose">{data.education.notes}</p>
                    </div>
                    <footer className="ql-footer">
                      <span className="ql-subtle-note">Undergraduate Research: 4 Papers</span>
                      <button
                        type="button"
                        className="ql-btn-primary"
                        onClick={() => onSelectStation('research')}
                      >
                        Browse 4 Published Papers <ArrowUpRight size={15} />
                      </button>
                    </footer>
                  </>
                )}
              </div>
            )}

            {/* STATION 05: HIRE / FREELANCE & B2B COMMISSIONING */}
            {activeStation === 'commission' && (
              <div className="ql-pane-inner" key={selectedService.id}>
                <div className="ql-body-group">
                  <div className="ql-eyebrow-row">
                    <span className="ql-eyebrow">
                      {selectedService.audience} · {selectedService.timeline}
                    </span>
                    <span className="ql-subtle-note">{selectedService.engagementNote}</span>
                  </div>

                  <h2 className="ql-title" style={{ fontSize: '1.35rem' }}>
                    {selectedService.title}
                  </h2>
                  <p className="ql-prose">{selectedService.idealFor}</p>

                  <ul className="ql-clean-list">
                    {selectedService.deliverables.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>

                  {/* Progressive Disclosure for Project Brief Customization */}
                  <div className="ql-disclosure-box">
                    <button
                      type="button"
                      className="ql-disclosure-trigger"
                      onClick={() => setTechExpanded((v) => !v)}
                    >
                      <span>
                        {techExpanded
                          ? 'Hide Custom Project Note & Details'
                          : 'Add Your Name & Project Details (Optional)'}
                      </span>
                      {techExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>

                    {techExpanded && (
                      <div className="ql-disclosure-body">
                        <div className="ql-form-grid">
                          <input
                            className="ql-input"
                            placeholder="Your Name"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                          />
                          <input
                            className="ql-input"
                            placeholder="Company (Optional)"
                            value={clientCompany}
                            onChange={(e) => setClientCompany(e.target.value)}
                          />
                        </div>
                        <textarea
                          className="ql-input"
                          style={{ marginTop: '8px', minHeight: '64px', resize: 'vertical' }}
                          placeholder="Briefly describe your AI product, NLP pipeline, or B2B requirement..."
                          value={preselectedGoal}
                          onChange={(e) => onPreselectedGoalChange(e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <footer className="ql-footer ql-footer-wrap">
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="button" className="ql-btn-ghost" onClick={handleCopyBrief}>
                      {briefCopied ? <Check size={14} /> : <Copy size={14} />}
                      {briefCopied ? 'Copied Brief' : 'Copy Brief'}
                    </button>

                    {whatsAppHref ? (
                      <a
                        href={whatsAppHref}
                        target="_blank"
                        rel="noreferrer"
                        className="ql-btn-ghost"
                      >
                        <MessageSquare size={14} />
                        WhatsApp Item
                      </a>
                    ) : import.meta.env.DEV ? (
                      <button
                        type="button"
                        className="ql-btn-ghost"
                        onClick={() => onOpenExecutiveCV(true)}
                        title="Owner (Dev Only): Add WhatsApp number in Edit Mode whenever ready"
                      >
                        <MessageSquare size={14} />
                        WhatsApp (Dev: Set Number)
                      </button>
                    ) : null}
                  </div>

                  <a href={mailtoHref} className="ql-btn-primary">
                    <Mail size={15} />
                    Send Official Inquiry
                  </a>
                </footer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
