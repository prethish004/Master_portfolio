import React, { useMemo, useState } from 'react';
import { Activity, Cpu, ScanSearch } from 'lucide-react';

interface LiveSignalProbeProps {
  onTriggerPulse: () => void;
  onRequestCustomApi?: () => void;
}

const SAMPLE_INPUTS = [
  {
    id: 'synthetic-review',
    label: '01 // LLM Synthetic Review',
    text: 'This product consistently delivers exceptional performance across every operational dimension. Furthermore, the build quality demonstrates meticulous craftsmanship while maintaining optimal value.',
  },
  {
    id: 'human-support',
    label: '02 // Human Escalation Log',
    text: 'Honestly frustrated — tried deploying the webhook twice since 9am and invoice #4821 still hangs on timeout!! Need someone from ops to check the queue ASAP.',
  },
  {
    id: 'codemixed-feedback',
    label: '03 // Regional Code-Mixed Feedback',
    text: 'App response romba fast ah iruku after the recent update, dashboard accuracy super — waiting for bulk CSV export feature next release.',
  },
];

export const LiveSignalProbe: React.FC<LiveSignalProbeProps> = ({
  onTriggerPulse,
  onRequestCustomApi,
}) => {
  const [activePreset, setActivePreset] = useState(SAMPLE_INPUTS[0].id);
  const [inputText, setInputText] = useState(SAMPLE_INPUTS[0].text);

  const analysis = useMemo(() => {
    const clean = inputText.trim();
    if (!clean) {
      return {
        syntheticProb: 0,
        sentimentScore: 50,
        sentimentLabel: 'IDLE // AWAITING INPUT',
        burstiness: 0,
        verdict: 'NO SIGNAL BUFFERED',
        tokenCount: 0,
      };
    }

    const words = clean.split(/\s+/);
    const lower = clean.toLowerCase();

    // Deterministic stylometric & lexical heuristics for interactive lab demonstration
    const llmMarkers = [
      'furthermore',
      'consistently',
      'exceptional',
      'operational',
      'meticulous',
      'optimal',
      'moreover',
      'comprehensive',
      'delivers',
      'dimension',
    ];
    const humanInformalMarkers = ['—', '!!', 'asap', 'honestly', 'romba', 'iruku', '#', '9am', 'super'];
    const positiveMarkers = ['fast', 'super', 'exceptional', 'optimal', 'craftsmanship', 'value', 'good', 'accurate', 'accuracy'];
    const negativeMarkers = ['frustrated', 'timeout', 'hangs', 'broken', 'fail', 'delay', 'error', 'angry', 'slow'];

    let llmHits = 0;
    let humanHits = 0;
    let posHits = 0;
    let negHits = 0;

    llmMarkers.forEach((m) => {
      if (lower.includes(m)) llmHits += 1;
    });
    humanInformalMarkers.forEach((m) => {
      if (lower.includes(m)) humanHits += 1;
    });
    positiveMarkers.forEach((m) => {
      if (lower.includes(m)) posHits += 1;
    });
    negativeMarkers.forEach((m) => {
      if (lower.includes(m)) negHits += 1;
    });

    const lengths = words.map((w) => w.replace(/[^a-zA-Z0-9]/g, '').length);
    const avgLen = lengths.reduce((a, b) => a + b, 0) / Math.max(1, lengths.length);
    const variance =
      lengths.reduce((acc, l) => acc + Math.pow(l - avgLen, 2), 0) / Math.max(1, lengths.length);

    const burstiness = Math.min(98, Math.round(variance * 6.5 + humanHits * 9));
    const rawSynthetic = Math.max(
      6,
      Math.min(96, Math.round(42 + llmHits * 13 - humanHits * 14 + (avgLen > 6.1 ? 14 : -6)))
    );

    const rawSentiment = Math.max(
      8,
      Math.min(95, Math.round(52 + posHits * 15 - negHits * 18))
    );

    let sentimentLabel = 'NEUTRAL // INFORMATIONAL';
    if (rawSentiment >= 66) sentimentLabel = 'POSITIVE // CONSTRUCTIVE POLARITY';
    if (rawSentiment <= 38) sentimentLabel = 'NEGATIVE // ESCALATION RISK';

    const verdict =
      rawSynthetic >= 65
        ? 'HIGH SYNTHETIC / LLM STYLOMETRY SIGNATURE'
        : 'ORGANIC HUMAN / CODE-MIXED DISCOURSE';

    return {
      syntheticProb: rawSynthetic,
      sentimentScore: rawSentiment,
      sentimentLabel,
      burstiness,
      verdict,
      tokenCount: words.length,
    };
  }, [inputText]);

  const handleSelectPreset = (preset: (typeof SAMPLE_INPUTS)[number]) => {
    setActivePreset(preset.id);
    setInputText(preset.text);
    onTriggerPulse();
  };

  return (
    <div className="probe-panel">
      <div className="probe-input-col">
        <div className="telemetry-row" style={{ paddingBottom: '12px' }}>
          <span className="mono-index" style={{ color: 'var(--ink-primary)' }}>
            <ScanSearch size={14} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
            INTERACTIVE BENCH // STYLOMETRY &amp; SENTIMENT PROBE
          </span>
          <span className="mono-index">TOKENS: {analysis.tokenCount}</span>
        </div>

        <div className="preset-strip" role="group" aria-label="Sample text presets">
          {SAMPLE_INPUTS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`preset-chip ${activePreset === p.id ? 'active' : ''}`}
              onClick={() => handleSelectPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <label htmlFor="signal-probe-input" className="mono-index">
          INPUT STREAM (PASTE ENGLISH OR DRAVIDIAN CODE-MIXED TEXT)
        </label>
        <textarea
          id="signal-probe-input"
          className="probe-textarea"
          value={inputText}
          onChange={(e) => {
            setActivePreset('custom');
            setInputText(e.target.value);
            onTriggerPulse();
          }}
          placeholder="Type or paste sample text to inspect synthetic stylometry vs. sentiment polarity..."
        />
      </div>

      <div className="probe-output-col">
        <div>
          <div className="telemetry-row" style={{ marginBottom: '20px', paddingBottom: '12px' }}>
            <span className="mono-index">
              <Cpu size={14} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
              CLASSIFIER TELEMETRY READOUT
            </span>
            <span className="verified-badge">LIVE HEURISTIC DEMO</span>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 700,
              marginBottom: '20px',
              color: analysis.syntheticProb >= 65 ? 'var(--accent-orange)' : 'var(--status-lime)',
            }}
          >
            {analysis.verdict}
          </div>

          <div className="meter-stack">
            <div className="meter-row">
              <div className="meter-label-line">
                <span>AI / Synthetic Stylometry Probability</span>
                <span>{analysis.syntheticProb}%</span>
              </div>
              <div className="meter-track">
                <div className="meter-fill" style={{ width: `${analysis.syntheticProb}%` }} />
              </div>
            </div>

            <div className="meter-row">
              <div className="meter-label-line">
                <span>Sentiment Polarity ({analysis.sentimentLabel})</span>
                <span>{analysis.sentimentScore} / 100</span>
              </div>
              <div className="meter-track">
                <div className="meter-fill lime" style={{ width: `${analysis.sentimentScore}%` }} />
              </div>
            </div>

            <div className="meter-row">
              <div className="meter-label-line">
                <span>Lexical Variance &amp; Human Burstiness</span>
                <span>{analysis.burstiness}%</span>
              </div>
              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{
                    width: `${analysis.burstiness}%`,
                    background: 'var(--ink-primary)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--line-grid)',
            paddingTop: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <span className="mono-index">
            <Activity size={13} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
            BASED ON NAACL 2025 &amp; LT-EDI RESEARCH DOMAINS
          </span>
          <button
            type="button"
            onClick={onRequestCustomApi}
            className="drawer-inline-link"
            style={{ color: 'var(--accent-orange)' }}
          >
            DEPLOY CUSTOM API FOR YOUR BUSINESS -&gt;
          </button>
        </div>
      </div>
    </div>
  );
};
