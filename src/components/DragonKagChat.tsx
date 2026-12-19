import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  GitBranch,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { PortfolioData } from '../data/portfolioData';
import { StationId } from './WalkableLabWorld';
import { KagAction, KagQueryResult, queryPortfolioKag } from '../utils/kagEngine';
import { studioSound } from '../utils/soundFx';
import { trackPortfolioEvent } from '../utils/analytics';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  kag?: KagQueryResult;
}

interface DragonKagChatProps {
  open: boolean;
  data: PortfolioData;
  externalPrompt?: { seq: number; text: string } | null;
  onClose: () => void;
  onHighlightNodes?: (nodeIds: string[]) => void;
  onNavigateStation: (station: StationId, hireGoal?: string) => void;
  onOpenCV: () => void;
}

const STARTER_PROMPTS = [
  { short: 'About Prethish', full: 'Summarize Prethish and his background' },
  { short: 'AI Anime Dubbing v3', full: 'Explain his AI Anime Dubbing Pipeline and FFmpeg Audio Swap tool' },
  { short: 'Voice Ordering App', full: 'Explain his Voice-Based Restaurant Ordering System' },
  { short: 'NAACL 2025 Ranks', full: 'Which projects are backed by published papers?' },
  { short: 'Hire / B2B Options', full: 'How can we hire him for freelance or B2B?' },
];

export const DragonKagChat: React.FC<DragonKagChatProps> = ({
  open,
  data,
  externalPrompt = null,
  onClose,
  onHighlightNodes,
  onNavigateStation,
  onOpenCV,
}) => {
  const createWelcomeMessage = (): ChatMessage => ({
    id: 'welcome-msg',
    role: 'assistant',
    kag: {
      headline: 'Hi, I am Byte — Curated Portfolio KAG Assistant',
      paragraphs: [
        'I answer strictly from Prethish G. A.’s curated client-side knowledge graph (5 AI systems, 4 peer-reviewed papers, Veelead Solutions & KESS tenure, and hiring/B2B tracks). If you ask something outside this graph, I will tell you honestly.',
      ],
      bullets: [],
      citations: ['Profile Record (Person)', '5 AI Systems', '4 Peer-Reviewed Papers'],
      isOutOfScope: false,
      matchedNodes: [
        { id: 'person:prethish', type: 'Person', label: 'Prethish G. A.' },
        { id: 'proj:all', type: 'Project', label: '5 AI Systems' },
        { id: 'pub:all', type: 'Publication', label: '4 Peer-Reviewed Papers' },
      ],
      hopTraces: [
        {
          fromLabel: 'Prethish G. A.',
          relation: 'ENGINEERED',
          toLabel: '5 AI Systems',
        },
        {
          fromLabel: 'Prethish G. A.',
          relation: 'CO_AUTHORED',
          toLabel: 'ACL Anthology & Springer Papers',
        },
      ],
      actions: [
        { label: 'Explore Projects', station: 'systems' },
        { label: '1-Page CV', openCV: true },
        { label: 'Hire / B2B', station: 'commission', primary: true },
      ],
      latencyMs: 2,
    },
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [expandedTraces, setExpandedTraces] = useState<Record<string, boolean>>({});

  const feedRef = useRef<HTMLDivElement | null>(null);
  const lastTurnRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastHandledSeqRef = useRef(0);
  const msgSeqRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const runKagQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isThinking) return;

    studioSound.playSelect();
    const userMsg: ChatMessage = {
      id: `u-${++msgSeqRef.current}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    const kagRes = await queryPortfolioKag(trimmed, data);
    if (!isMountedRef.current) return;
    studioSound.playDragonChirp();
    trackPortfolioEvent('byte_query', { outOfScope: Boolean(kagRes.isOutOfScope) });
    onHighlightNodes?.(kagRes.matchedNodes.map((n) => n.id));

    const botMsg: ChatMessage = {
      id: `b-${++msgSeqRef.current}`,
      role: 'assistant',
      kag: kagRes,
    };

    setMessages((prev) => [...prev, botMsg]);
    setIsThinking(false);
  };

  useEffect(() => {
    if (!open || !externalPrompt || isThinking) return;
    if (externalPrompt.seq !== lastHandledSeqRef.current) {
      lastHandledSeqRef.current = externalPrompt.seq;
      void runKagQuestion(externalPrompt.text);
    }
  }, [open, externalPrompt, isThinking]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const feedEl = feedRef.current;
    if (feedEl) {
      if (messages.length <= 1) {
        feedEl.scrollTop = 0;
      } else if (lastTurnRef.current) {
        feedEl.scrollTop = Math.max(0, lastTurnRef.current.offsetTop - 12);
      }
    }
  }, [open, messages.length]);

  if (!open) return null;

  const submitQuestion = (rawQuestion: string) => {
    void runKagQuestion(rawQuestion);
  };

  const handleActionClick = (act: KagAction) => {
    studioSound.playSelect();
    if (act.externalUrl) {
      window.open(act.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (act.openCV) {
      onClose();
      onOpenCV();
      return;
    }
    if (act.station) {
      onNavigateStation(act.station, act.hireGoal);
    }
  };

  const toggleTrace = (msgId: string) => {
    setExpandedTraces((prev) => {
      const nextOpen = !prev[msgId];
      if (nextOpen) {
        window.requestAnimationFrame(() => {
          const feedEl = feedRef.current;
          if (feedEl) {
            feedEl.scrollTop = Math.min(feedEl.scrollHeight, feedEl.scrollTop + 130);
          }
        });
      }
      return { ...prev, [msgId]: nextOpen };
    });
  };

  const resetChat = () => {
    studioSound.playSelect();
    setExpandedTraces({});
    onHighlightNodes?.([]);
    setMessages([createWelcomeMessage()]);
  };

  const lastUserIdx = messages.length >= 2 ? messages.length - 2 : -1;

  return (
    <aside
      className="kag-chat-panel"
      role="dialog"
      aria-label="Byte KAG Portfolio Assistant"
    >
      {/* Top Header */}
      <header className="kag-chat-header">
        <div className="kag-header-id">
          <span className="kag-online-dot" aria-hidden="true" />
          <div>
            <div className="kag-header-title">BYTE · CURATED KAG ASSISTANT</div>
            <div className="kag-header-sub">Client-Side Knowledge Graph · Verified Facts Only</div>
          </div>
        </div>

        <div className="kag-header-controls">
          <button
            type="button"
            className="kag-icon-btn"
            onClick={resetChat}
            aria-label="Reset conversation"
            title="Reset conversation"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            className="kag-icon-btn"
            onClick={onClose}
            aria-label="Close Byte assistant"
            title="Close (ESC)"
          >
            <X size={15} />
          </button>
        </div>
      </header>

      {/* Scrollable Message Stream */}
      <div ref={feedRef} className="kag-chat-feed">
        {messages.map((msg, mIdx) => {
          if (msg.role === 'user') {
            return (
              <div
                key={msg.id}
                ref={mIdx === lastUserIdx ? lastTurnRef : undefined}
                className="kag-msg-user"
              >
                {msg.text}
              </div>
            );
          }

          const kag = msg.kag!;
          const traceOpen = Boolean(expandedTraces[msg.id]);

          return (
            <div key={msg.id} className="kag-msg-bot">
              <div className="kag-bot-headline">{kag.headline}</div>

              {kag.paragraphs.map((p, idx) => (
                <p key={idx} className="kag-bot-prose">
                  {p}
                </p>
              ))}

              {kag.bullets.length > 0 && (
                <ul className="kag-bot-bullets">
                  {kag.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}

              {kag.citations && kag.citations.length > 0 && (
                <div className="kag-citation-line">
                  Sources: {kag.citations.join(' · ')}
                </div>
              )}

              {/* Progressive Disclosure (#4): Collapsible KAG Reasoning Subgraph Trace */}
              {kag.hopTraces.length > 0 && (
                <div className="kag-trace-wrap">
                  <button
                    type="button"
                    className="kag-trace-toggle"
                    onClick={() => toggleTrace(msg.id)}
                  >
                    <span className="kag-trace-toggle-left">
                      <GitBranch size={12} />
                      <span>
                        {traceOpen ? 'Hide' : 'View'} KAG Graph Trace ({kag.matchedNodes.length}{' '}
                        nodes · {kag.hopTraces.length} hops)
                      </span>
                    </span>
                    {traceOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>

                  {traceOpen && (
                    <div className="kag-trace-body">
                      <div className="kag-trace-nodes">
                        {kag.matchedNodes.map((n) => (
                          <span key={n.id} className="kag-node-chip">
                            <span className="kag-node-type">{n.type}</span>
                            <span>{n.label}</span>
                          </span>
                        ))}
                      </div>
                      <div className="kag-trace-hops">
                        {kag.hopTraces.map((h, i) => (
                          <div key={i} className="kag-hop-row">
                            <span>{h.fromLabel}</span>
                            <span className="kag-hop-rel">--[{h.relation}]--&gt;</span>
                            <span>{h.toLabel}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Studio Navigation & External Verification Actions */}
              {kag.actions.length > 0 && (
                <div className="kag-action-row">
                  {kag.actions.map((act, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={act.primary ? 'kag-btn-primary' : 'kag-btn-ghost'}
                      onClick={() => handleActionClick(act)}
                    >
                      <span>{act.label}</span>
                      <ArrowUpRight size={13} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pinned Horizontal Quick-Prompt Strip */}
      <div className="kag-quick-strip" aria-label="Suggested KAG questions">
        {STARTER_PROMPTS.map((item) => (
          <button
            key={item.short}
            type="button"
            className="kag-prompt-chip"
            onClick={() => submitQuestion(item.full)}
          >
            {item.short}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        className="kag-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion(input);
        }}
      >
        <input
          ref={inputRef}
          type="text"
          className="kag-text-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Byte about Prethish, projects, papers..."
          aria-label="Ask Byte a question"
        />
        <button
          type="submit"
          className="kag-send-btn"
          disabled={!input.trim() || isThinking}
          aria-label="Send question"
        >
          <Send size={14} />
        </button>
      </form>
    </aside>
  );
};
