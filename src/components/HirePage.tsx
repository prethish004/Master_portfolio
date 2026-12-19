import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Calendar,
  Check,
  Copy,
  FileText,
  Mail,
  MessageSquare,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { PortfolioData } from '../data/portfolioData';
import { trackPortfolioEvent } from '../utils/analytics';

interface HirePageProps {
  data: PortfolioData;
  initialGoal?: string;
  onReturnToStudio: () => void;
  onOpenCV: () => void;
}

export const HirePage: React.FC<HirePageProps> = ({
  data,
  initialGoal = '',
  onReturnToStudio,
  onOpenCV,
}) => {
  const [audience, setAudience] = useState<'freelance' | 'b2b'>('freelance');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(data.services[0].id);
  const [clientName, setClientName] = useState('');
  const [clientOrg, setClientOrg] = useState('');
  const [projectGoal, setProjectGoal] = useState(initialGoal);
  const [briefCopied, setBriefCopied] = useState(false);

  const freelanceServices = useMemo(
    () => data.services.filter((s) => s.audience === 'FREELANCE'),
    [data.services]
  );
  const b2bServices = useMemo(
    () => data.services.filter((s) => s.audience === 'OFFICIAL BUSINESS'),
    [data.services]
  );

  const visibleServices = audience === 'freelance' ? freelanceServices : b2bServices;
  const activeService =
    visibleServices.find((s) => s.id === selectedServiceId) || visibleServices[0] || data.services[0];

  const switchAudience = (next: 'freelance' | 'b2b') => {
    setAudience(next);
    const list = next === 'freelance' ? freelanceServices : b2bServices;
    if (list[0]) setSelectedServiceId(list[0].id);
    trackPortfolioEvent('hire_audience_switch', { audience: next });
  };

  const composedBrief = useMemo(() => {
    const label = audience === 'b2b' ? 'Official Business / B2B Contract' : 'Freelance Project';
    const sender = clientName.trim() || '[Your Name]';
    const org = clientOrg.trim() ? ` (${clientOrg.trim()})` : '';
    const goal =
      projectGoal.trim() ||
      'Looking to discuss scope, timeline, and milestones for an AI application.';
    return [
      `Engagement Type: ${label}`,
      `Track: ${activeService.title}`,
      `From: ${sender}${org}`,
      `Project Brief: ${goal}`,
    ].join('\n');
  }, [audience, activeService.title, clientName, clientOrg, projectGoal]);

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(composedBrief);
      trackPortfolioEvent('hire_brief_copy', { audience, track: activeService.id });
      setBriefCopied(true);
      window.setTimeout(() => setBriefCopied(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  // Anti-scraper: assemble contact URLs only on user click, never rendering raw phone digits in DOM
  const handleSendEmail = () => {
    trackPortfolioEvent('hire_contact_click', { method: 'email', audience });
    const subject = `[${audience === 'b2b' ? 'B2B' : 'Freelance'}] ${activeService.title}`;
    const href = `mailto:${data.profile.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(composedBrief)}`;
    window.location.href = href;
  };

  const handleOpenWhatsApp = () => {
    const digits = data.profile.whatsappNumber.replace(/[^0-9]/g, '');
    if (!digits) {
      handleSendEmail();
      return;
    }
    trackPortfolioEvent('hire_contact_click', { method: 'whatsapp', audience });
    window.open(
      `https://wa.me/${digits}?text=${encodeURIComponent(composedBrief)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <main className="hire-page-shell">
      <div className="hire-sheet">
        {/* Top Navigation Row */}
        <header className="hire-topbar">
          <button type="button" className="ql-btn-ghost" onClick={onReturnToStudio}>
            <ArrowLeft size={14} />
            Back to Studio
          </button>
          <button type="button" className="ql-btn-ghost" onClick={onOpenCV}>
            <FileText size={14} />
            1-Page Executive CV
          </button>
        </header>

        {/* Page Intro */}
        <section className="hire-hero">
          <div className="cv-status-line">
            <span className="cv-status-dot" />
            <span>{data.profile.availability}</span>
          </div>
          <h1 className="hire-title">Work With Prethish G. A.</h1>
          <p className="hire-lead">
            Choose the engagement track that matches your team — whether you need a focused
            freelance AI build or a formal B2B engineering contract under NDA.
          </p>

          {/* Audience Switcher (Separate Freelance vs Official B2B) */}
          <div className="hire-audience-tabs" role="tablist" aria-label="Client engagement audience">
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'freelance'}
              className={`hire-audience-tab ${audience === 'freelance' ? 'active' : ''}`}
              onClick={() => switchAudience('freelance')}
            >
              <UserCheck size={15} />
              <span>Freelance Builds</span>
              <span className="hire-tab-sub">Founders &amp; Startups</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'b2b'}
              className={`hire-audience-tab ${audience === 'b2b' ? 'active' : ''}`}
              onClick={() => switchAudience('b2b')}
            >
              <Building2 size={15} />
              <span>Official B2B Contracts</span>
              <span className="hire-tab-sub">Companies &amp; Agencies</span>
            </button>
          </div>
        </section>

        {/* Two-Column Body: Left = Audience-Specific Details, Right = Anti-Scraper Inquiry Form */}
        <div className="hire-grid">
          <div className="hire-details-col">
            {audience === 'freelance' ? (
              <>
                <h2 className="cv-section-title">Starter Packages &amp; Timelines</h2>
                <div className="hire-cards-stack">
                  {freelanceServices.map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      className={`hire-track-card ${activeService.id === srv.id ? 'selected' : ''}`}
                      onClick={() => setSelectedServiceId(srv.id)}
                    >
                      <div className="hire-track-head">
                        <strong>{srv.title}</strong>
                        <span className="ql-neutral-pill">{srv.timeline}</span>
                      </div>
                      <p className="hire-track-desc">{srv.idealFor}</p>
                      <ul className="ql-clean-list">
                        {srv.deliverables.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </button>
                  ))}
                </div>

                <div className="hire-info-box">
                  <div className="ql-spec-label">What I Can Build For You</div>
                  <ul className="ql-clean-list">
                    <li>Custom AI content detection, review authenticity, or spam scoring APIs</li>
                    <li>Multilingual sentiment, voice-of-customer, or social triage pipelines</li>
                    <li>End-to-end React / TypeScript + FastAPI SaaS MVPs with RAG or LLM workflows</li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <h2 className="cv-section-title">B2B Engagement Models</h2>
                <div className="hire-cards-stack">
                  {b2bServices.map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      className={`hire-track-card ${activeService.id === srv.id ? 'selected' : ''}`}
                      onClick={() => setSelectedServiceId(srv.id)}
                    >
                      <div className="hire-track-head">
                        <strong>{srv.title}</strong>
                        <span className="ql-neutral-pill">{srv.timeline}</span>
                      </div>
                      <p className="hire-track-desc">{srv.idealFor}</p>
                      <ul className="ql-clean-list">
                        {srv.deliverables.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </button>
                  ))}
                </div>

                <div className="hire-b2b-grid">
                  <div className="hire-info-box">
                    <div className="ql-spec-label">Engagement Structure</div>
                    <ul className="ql-clean-list">
                      <li>Fixed-scope milestone contracts or monthly retainers</li>
                      <li>Mutual NDA signed prior to dataset or codebase review</li>
                      <li>Full IP &amp; repository handoff with Docker + API docs</li>
                    </ul>
                  </div>

                  <div className="hire-info-box">
                    <div className="ql-spec-label">
                      <ShieldCheck size={13} style={{ display: 'inline', marginRight: 5 }} />
                      Security &amp; Data Handling
                    </div>
                    <ul className="ql-clean-list">
                      <li>Client datasets are never used to train external public models</li>
                      <li>Supports private VPC, on-premise Docker, or self-hosted inference</li>
                      <li>Environment-isolated secrets &amp; audited role-based API access</li>
                    </ul>
                  </div>
                </div>

                <div className="hire-info-box">
                  <div className="ql-spec-label">Production Stack &amp; Availability</div>
                  <div className="ql-pill-row" style={{ marginTop: 6 }}>
                    {[
                      'Python / FastAPI',
                      'PyTorch / XLM-RoBERTa',
                      'LLM / KAG / RAG',
                      'React / TypeScript',
                      'Docker / PostgreSQL',
                      'IST (UTC+5:30) · Async & Call Ready',
                    ].map((tag) => (
                      <span key={tag} className="ql-neutral-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Structured Contact Form (No Exposed Phone Numbers) */}
          <aside className="hire-form-card">
            <div className="ql-eyebrow">Direct Project Brief</div>
            <h2 className="hire-form-title">
              {audience === 'b2b' ? 'Request B2B Scope & NDA' : 'Start a Freelance Brief'}
            </h2>
            <p className="hire-form-sub">
              Selected track: <strong>{activeService.title}</strong>
            </p>

            <div className="hire-form-fields">
              <label className="hire-label">
                <span>Your Name</span>
                <input
                  className="ql-input"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Alex Chen"
                />
              </label>

              <label className="hire-label">
                <span>Company / Team (optional)</span>
                <input
                  className="ql-input"
                  value={clientOrg}
                  onChange={(e) => setClientOrg(e.target.value)}
                  placeholder="Acme Labs"
                />
              </label>

              <label className="hire-label">
                <span>What are you looking to build?</span>
                <textarea
                  className="ql-input"
                  rows={4}
                  value={projectGoal}
                  onChange={(e) => setProjectGoal(e.target.value)}
                  placeholder="Briefly describe your use case, target timeline, or dataset requirements..."
                />
              </label>
            </div>

            <div className="hire-form-actions">
              <button type="button" className="ql-btn-primary" onClick={handleSendEmail}>
                <Mail size={15} />
                Send Brief via Email
                <ArrowUpRight size={14} />
              </button>

              {data.profile.whatsappNumber.replace(/[^0-9]/g, '').length > 0 && (
                <button type="button" className="ql-btn-ghost" onClick={handleOpenWhatsApp}>
                  <MessageSquare size={15} />
                  Open Direct WhatsApp
                </button>
              )}

              <button type="button" className="ql-btn-ghost" onClick={handleCopyBrief}>
                {briefCopied ? <Check size={14} /> : <Copy size={14} />}
                {briefCopied ? 'Brief Copied to Clipboard' : 'Copy Formatted Brief'}
              </button>

              {data.profile.bookingUrl && (
                <a
                  href={data.profile.bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ql-btn-ghost"
                  onClick={() =>
                    trackPortfolioEvent('hire_contact_click', { method: 'calendar', audience })
                  }
                >
                  <Calendar size={14} />
                  Schedule 20-Min Intro Call
                </a>
              )}
            </div>

            <p className="hire-privacy-note">
              Contact links are assembled client-side on click to prevent automated scraper harvesting.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
};
