import { PortfolioData } from '../data/portfolioData';
import { StationId } from '../components/WalkableLabWorld';

export type KagEntityType =
  | 'Person'
  | 'Education'
  | 'Experience'
  | 'Project'
  | 'Publication'
  | 'Skill'
  | 'Service';

export interface KagNode {
  id: string;
  type: KagEntityType;
  label: string;
  code?: string;
  passage: string;
  keywords: string[];
  station?: StationId;
  url?: string;
}

export interface KagEdge {
  from: string;
  to: string;
  relation:
    | 'STUDIED_AT'
    | 'WORKS_AT'
    | 'WORKED_AT'
    | 'ENGINEERED'
    | 'CO_AUTHORED'
    | 'USES_TECH'
    | 'VALIDATED_BY_PAPER'
    | 'INFORMED_BY_RESEARCH'
    | 'OFFERS_TRACK';
}

export interface KagKnowledgeGraph {
  nodes: Map<string, KagNode>;
  edges: KagEdge[];
}

export interface KagHopTrace {
  fromLabel: string;
  relation: string;
  toLabel: string;
}

export interface KagAction {
  label: string;
  primary?: boolean;
  station?: StationId;
  openCV?: boolean;
  externalUrl?: string;
  hireGoal?: string;
}

export interface KagQueryResult {
  headline: string;
  paragraphs: string[];
  bullets: string[];
  citations: string[];
  isOutOfScope?: boolean;
  matchedNodes: { id: string; type: KagEntityType; label: string }[];
  hopTraces: KagHopTrace[];
  actions: KagAction[];
  latencyMs: number;
}

function cleanTempText(raw: string): string {
  return raw
    .replace(/\[TEMP[^\]]*\]/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatDisplayName(rawName: string): string {
  if (rawName.trim().toUpperCase() === 'PRETHISH G A') {
    return 'Prethish G. A.';
  }
  return rawName;
}

function normalizeToken(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9+#.-]/g, '');
}

const STOPWORDS = new Set([
  'is',
  'in',
  'on',
  'at',
  'to',
  'of',
  'or',
  'an',
  'as',
  'be',
  'by',
  'do',
  'if',
  'it',
  'me',
  'my',
  'no',
  'so',
  'up',
  'us',
  'we',
  'who',
  'what',
  'where',
  'when',
  'why',
  'how',
  'does',
  'did',
  'has',
  'have',
  'had',
  'his',
  'him',
  'he',
  'the',
  'and',
  'for',
  'with',
  'about',
  'from',
  'that',
  'this',
  'are',
  'was',
  'were',
  'can',
  'you',
  'tell',
  'explain',
  'show',
  'use',
  'used',
  'using',
  'which',
  'all',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9+#.-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function keywordMatchesToken(keyword: string, tok: string): boolean {
  if (keyword === tok) return true;
  if (tok.length >= 4 && keyword.length >= 4) {
    if (keyword === `${tok}s` || tok === `${keyword}s`) return true;
    if (keyword === `${tok}es` || tok === `${keyword}es`) return true;
  }
  return false;
}

const phraseRegexCache = new Map<string, RegExp>();

function matchesPhrase(qLower: string, term: string): boolean {
  if (term.includes(' ') || term.includes('/')) {
    return qLower.includes(term);
  }
  let re = phraseRegexCache.get(term);
  if (!re) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`, 'i');
    phraseRegexCache.set(term, re);
  }
  return re.test(qLower);
}

/**
 * Dynamically constructs a typed Entity-Relation Knowledge Graph + Mutual Text Index
 * directly from PortfolioData so Owner Edit Mode updates are reflected immediately.
 */
export function buildPortfolioKnowledgeGraph(data: PortfolioData): KagKnowledgeGraph {
  const nodes = new Map<string, KagNode>();
  const edges: KagEdge[] = [];

  const ensureSkillNode = (skillRaw: string): string => {
    const clean = skillRaw.trim();
    const slug = `skill:${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    if (!nodes.has(slug)) {
      nodes.set(slug, {
        id: slug,
        type: 'Skill',
        label: clean,
        passage: `Technical capability and stack component: ${clean}.`,
        keywords: [
          ...tokenize(clean),
          clean.toLowerCase(),
          ...(clean.toLowerCase().includes('xlm') ? ['roberta', 'transformer', 'multilingual'] : []),
          ...(clean.toLowerCase().includes('fastapi') ? ['api', 'backend', 'python', 'microservice'] : []),
          ...(clean.toLowerCase().includes('pytorch') ? ['deep', 'learning', 'neural', 'ml'] : []),
        ],
      });
    }
    return slug;
  };

  // 1. Central Developer Node
  const personId = 'person:prethish';
  nodes.set(personId, {
    id: personId,
    type: 'Person',
    label: data.profile.name,
    passage: `${data.profile.name} — ${data.profile.title}. ${cleanTempText(
      data.profile.shortBio
    )} ${cleanTempText(data.profile.tagline)} Availability: ${data.profile.availability}.`,
    keywords: [
      'prethish',
      'who',
      'about',
      'bio',
      'profile',
      'summary',
      'developer',
      'engineer',
      'researcher',
      'background',
      'introduce',
    ],
    station: 'desk',
  });

  // 2. Education Node
  const eduId = 'edu:kec';
  nodes.set(eduId, {
    id: eduId,
    type: 'Education',
    label: `${data.education.degree} — ${data.education.institution}`,
    code: data.education.shortCode,
    passage: `${data.education.degree} at ${data.education.institution} (${data.education.period}). ${cleanTempText(
      data.education.notes
    )}`,
    keywords: [
      'education',
      'degree',
      'college',
      'university',
      'btech',
      'aids',
      'ads',
      'kongu',
      'kec',
      '2021',
      '2025',
      'graduated',
      'study',
      'academic',
    ],
    station: 'chronology',
  });
  edges.push({ from: personId, to: eduId, relation: 'STUDIED_AT' });

  // 3. Experience Nodes
  for (const exp of data.experience) {
    const expId = `exp:${exp.id}`;
    const cleanSummary = cleanTempText(exp.summary);
    const cleanHighlights = exp.highlights.map(cleanTempText).filter(Boolean);
    nodes.set(expId, {
      id: expId,
      type: 'Experience',
      label: `${exp.role} @ ${exp.company}`,
      code: exp.period,
      passage: `${exp.company} (${exp.period}) — ${exp.role}. ${cleanSummary} Key work: ${cleanHighlights.join(
        ' '
      )}`,
      keywords: [
        ...tokenize(`${exp.company} ${exp.role} ${exp.period} ${cleanSummary}`),
        'experience',
        'career',
        'work',
        'job',
        'company',
        'tenure',
        'role',
      ],
      station: 'chronology',
    });
    edges.push({
      from: personId,
      to: expId,
      relation: exp.status.includes('CURRENT') ? 'WORKS_AT' : 'WORKED_AT',
    });
    for (const sk of exp.stack) {
      const skId = ensureSkillNode(sk);
      edges.push({ from: expId, to: skId, relation: 'USES_TECH' });
    }
  }

  // 4. Publication Nodes
  for (const pub of data.publications) {
    const pubId = `pub:${pub.id}`;
    nodes.set(pubId, {
      id: pubId,
      type: 'Publication',
      label: pub.title,
      code: pub.code,
      passage: `${pub.title} (${pub.year}, ${pub.publisher}). Venue: ${pub.venue}. Authors: ${pub.authors}. Summary: ${pub.summary}`,
      keywords: [
        ...tokenize(`${pub.title} ${pub.venue} ${pub.publisher} ${pub.year} ${pub.summary}`),
        'paper',
        'papers',
        'publication',
        'publications',
        'research',
        'published',
        'acl',
        'naacl',
        'springer',
        'anthology',
        'dravidian',
      ],
      station: 'research',
      url: pub.url,
    });
    edges.push({ from: personId, to: pubId, relation: 'CO_AUTHORED' });
  }

  // Link Publications to core ML/NLP Skills
  const pubSkillPairs: [string, string[]][] = [
    ['pub:pub-01', ['XLM-RoBERTa', 'BERT', 'TF-IDF']],
    ['pub:pub-02', ['XLM-RoBERTa', 'CNN', 'Librosa']],
    ['pub:pub-03', ['Scikit-Learn', 'Transformers']],
    ['pub:pub-04', ['Scikit-Learn', 'Python']],
  ];
  for (const [pId, skList] of pubSkillPairs) {
    if (nodes.has(pId)) {
      for (const sk of skList) {
        edges.push({ from: pId, to: ensureSkillNode(sk), relation: 'USES_TECH' });
      }
    }
  }

  // 5. Project Nodes + Cross-Links to Papers & Tech Stack
  for (const proj of data.projects) {
    const projId = `proj:${proj.id}`;
    const cleanTitle = cleanTempText(proj.title) || proj.title;
    const cleanProblem = cleanTempText(proj.problem);
    const cleanArch = cleanTempText(proj.architecture);
    const cleanOutcome = cleanTempText(proj.outcome);
    const flowText = proj.flowSteps.map((f) => `${f.stage} ${f.title} (${f.detail})`).join(' -> ');

    nodes.set(projId, {
      id: projId,
      type: 'Project',
      label: cleanTitle,
      code: proj.code,
      passage: `${cleanTitle} [${proj.category}]. Problem: ${cleanProblem} Architecture: ${cleanArch} Pipeline: ${flowText}. Outcome: ${cleanOutcome}`,
      keywords: [
        ...tokenize(`${cleanTitle} ${proj.category} ${cleanProblem} ${cleanArch} ${cleanOutcome}`),
        'project',
        'projects',
        'system',
        'systems',
        'built',
        'portfolio',
        'architecture',
      ],
      station: 'systems',
    });
    edges.push({ from: personId, to: projId, relation: 'ENGINEERED' });

    for (const sk of proj.stack) {
      const skId = ensureSkillNode(sk);
      edges.push({ from: projId, to: skId, relation: 'USES_TECH' });
    }
  }

  // Explicit Research <-> System Grounding Edges (Multi-Hop KAG Core)
  if (nodes.has('proj:proj-enterprise-agent') && nodes.has('pub:pub-01')) {
    edges.push({
      from: 'proj:proj-enterprise-agent',
      to: 'pub:pub-01',
      relation: 'VALIDATED_BY_PAPER',
    });
  }
  if (nodes.has('proj:proj-multimodal') && nodes.has('pub:pub-02')) {
    edges.push({
      from: 'proj:proj-multimodal',
      to: 'pub:pub-02',
      relation: 'VALIDATED_BY_PAPER',
    });
  }
  if (nodes.has('proj:proj-sentiment') && nodes.has('exp:exp-kess')) {
    edges.push({
      from: 'proj:proj-sentiment',
      to: 'exp:exp-kess',
      relation: 'WORKED_AT',
    });
  }

  // 6. Freelance & B2B Service Nodes
  for (const srv of data.services) {
    const srvId = `srv:${srv.id}`;
    const cleanTimeline = cleanTempText(srv.timeline) || srv.timeline;
    nodes.set(srvId, {
      id: srvId,
      type: 'Service',
      label: `${srv.title} (${srv.audience})`,
      code: srv.code,
      passage: `${srv.audience} Track: ${srv.title} (Timeline: ${cleanTimeline}). Deliverables: ${srv.deliverables.join(
        '; '
      )}. Ideal for: ${srv.idealFor}`,
      keywords: [
        ...tokenize(`${srv.title} ${srv.audience} ${srv.idealFor} ${srv.deliverables.join(' ')}`),
        'hire',
        'hiring',
        'freelance',
        'b2b',
        'business',
        'contract',
        'retainer',
        'service',
        'services',
        'mvp',
        'consulting',
        'price',
        'pricing',
        'cost',
        'contact',
        'whatsapp',
        'commission',
      ],
      station: 'commission',
    });
    edges.push({ from: personId, to: srvId, relation: 'OFFERS_TRACK' });
  }

  return { nodes, edges };
}

type QueryIntent =
  | 'dragon_meta'
  | 'paper_project_bridge'
  | 'projects'
  | 'publications'
  | 'experience_edu'
  | 'hire_b2b'
  | 'skill_lookup'
  | 'overview';

function detectIntent(qLower: string, tokens: string[]): QueryIntent {
  const qNorm = qLower.replace(/\bb\.tech\b/g, 'btech');
  const has = (words: string[]) =>
    words.some((w) => matchesPhrase(qNorm, w) || tokens.includes(w));

  if (
    has(['sys 05', 'sys // 05', 'observatory', 'graph engine', 'kag graph engine', '3d ai observatory'])
  ) {
    return 'projects';
  }
  if (has(['byte', 'dragon', 'kag', 'how do you work', 'what are you'])) {
    return 'dragon_meta';
  }
  if (
    has(['hire', 'freelance', 'b2b', 'contract', 'retainer', 'service', 'services', 'contact', 'whatsapp', 'email', 'price', 'pricing', 'cost', 'commission', 'available'])
  ) {
    return 'hire_b2b';
  }
  if (
    has(['paper', 'papers', 'publication', 'publications', 'acl', 'naacl', 'springer', 'lt-edi', 'dravidian', 'anthology']) &&
    has(['project', 'projects', 'system', 'systems', 'link', 'linked', 'backed', 'connect', 'relate', 'which'])
  ) {
    return 'paper_project_bridge';
  }
  if (
    has([
      'xlm',
      'roberta',
      'xlm-roberta',
      'bert',
      'mbert',
      'pytorch',
      'fastapi',
      'librosa',
      'cnn',
      'docker',
      'react',
      'rag',
      'crewai',
      'llamaindex',
      'langchain',
      'claude',
      'gemini',
      'aws',
      'azure',
      'vercel',
      'ffmpeg',
      'streamlit',
      'selenium',
      'scikit',
      'tfidf',
      'tf-idf',
      'diarization',
      'voice cloning',
      'hugging face',
      'three.js',
      'gsap',
      'typescript',
      'stack',
      'skills',
      'tech',
    ]) &&
    !has(['explain his ai content', 'explain his ai anime', 'all projects'])
  ) {
    return 'skill_lookup';
  }
  if (has(['paper', 'papers', 'publication', 'publications', 'research', 'acl', 'naacl', 'springer', 'lt-edi', 'cite', 'author'])) {
    return 'publications';
  }
  if (has(['experience', 'career', 'veelead', 'vered', 'kess', 'education', 'college', 'kongu', 'degree', 'btech', 'aids', 'ads', 'work history', 'background'])) {
    if (!has(['summary', 'summarize', 'who is', 'tell me about prethish', 'introduce'])) {
      return 'experience_edu';
    }
  }
  if (has(['project', 'projects', 'system', 'systems', 'detection', 'dubbing', 'anime', 'voice', 'restaurant', 'ordering', 'audio', 'swap', 'multimodal', 'moderation', 'github', 'prethish004', 'built'])) {
    return 'projects';
  }
  return 'overview';
}

/**
 * Executes Hybrid Lexical + 2-Hop Knowledge Graph Retrieval & Grounded Synthesis.
 * Optionally delegates final prose phrasing to a backend LLM endpoint if configured.
 */
export async function queryPortfolioKag(
  query: string,
  data: PortfolioData,
  options?: { llmEndpoint?: string }
): Promise<KagQueryResult> {
  const t0 = performance.now();
  const qTrim = query.trim();
  if (!qTrim) {
    return {
      headline: 'Ask Byte About Prethish G. A.',
      paragraphs: [
        'Enter a question about Prethish’s 5 AI systems, 4 peer-reviewed papers, Veelead Solutions & KESS experience, or freelance / B2B hiring options.',
      ],
      bullets: [],
      citations: ['Scope Guard · Curated Portfolio KAG'],
      isOutOfScope: true,
      matchedNodes: [],
      hopTraces: [],
      actions: [
        { label: 'Explore Projects', station: 'systems' },
        { label: '1-Page CV', openCV: true },
      ],
      latencyMs: 1,
    };
  }
  const kg = buildPortfolioKnowledgeGraph(data);
  const qLower = qTrim.toLowerCase();
  const qTokens = tokenize(qTrim).map(normalizeToken);
  const intent = detectIntent(qLower, qTokens);

  // Step 1: Score every KG node via BM25-lite lexical + entity-label overlap
  const scores = new Map<string, number>();
  for (const [id, node] of kg.nodes.entries()) {
    let score = 0;
    const labelLower = node.label.toLowerCase();
    const passageLower = node.passage.toLowerCase();

    if (labelLower.length > 3 && matchesPhrase(qLower, labelLower)) {
      score += 9;
    }

    for (const tok of qTokens) {
      if (tok.length < 2) continue;
      if (matchesPhrase(labelLower, tok)) score += 4.2;
      if (node.keywords.some((k) => keywordMatchesToken(k, tok))) score += 2.6;
      if (matchesPhrase(passageLower, tok)) score += 1.4;
    }

    // Intent prior boost so broad category questions pull the exact typed subgraph
    if (intent === 'projects' && node.type === 'Project') score += 2.2;
    if (intent === 'publications' && node.type === 'Publication') score += 2.5;
    if (intent === 'experience_edu' && (node.type === 'Experience' || node.type === 'Education'))
      score += 2.5;
    if (intent === 'hire_b2b' && node.type === 'Service') score += 2.8;
    if (intent === 'skill_lookup' && node.type === 'Skill' && score > 0) score += 3.5;
    if (intent === 'overview' && node.type === 'Person') score += 5.0;

    if (score > 0) {
      scores.set(id, score);
    }
  }

  // Honest Out-of-Scope Detection: If the user asks about anything outside Prethish's curated graph,
  // say "I don't know" clearly instead of returning an unrelated bio!
  const explicitBioTriggers = [
    'prethish',
    'bio',
    'summary',
    'summarize',
    'introduce',
    'profile',
    'background',
    'hi',
    'hello',
    'hey',
  ];
  const isThirdPartyWho =
    /\bwho\b/i.test(qLower) &&
    !/\b(prethish|he|his|him|you|developer|engineer|author|researcher|owner|creator|built)\b/i.test(
      qLower
    );
  const isExplicitAboutSelf =
    (/\bwho\b/i.test(qLower) && !isThirdPartyWho) ||
    (/\babout\b/i.test(qLower) &&
      /\b(prethish|he|his|him|you|yourself|portfolio|studio|this)\b/i.test(qLower));
  const isExplicitGreetingOrBio =
    isExplicitAboutSelf ||
    explicitBioTriggers.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(qLower));
  const rawMaxLexicalScore = [...scores.entries()]
    .filter(([id]) => id !== 'person:prethish')
    .reduce((max, [, val]) => Math.max(max, val), 0);

  if (intent === 'overview' && !isExplicitGreetingOrBio && rawMaxLexicalScore < 2.4) {
    const latencyMs = Math.max(1, Math.round(performance.now() - t0));
    return {
      headline: 'Outside My Verified Portfolio Graph',
      paragraphs: [
        `I do not have verified information on "${qTrim}". I am a curated client-side Knowledge-Graph assistant — not a general-purpose cloud LLM — and I only answer from Prethish G. A.'s verified portfolio records.`,
      ],
      bullets: [
        'Ask about his 5 AI systems (AI Anime Dubbing v3, Voice Restaurant Ordering, Multimodal Hate Speech, AI Content Detection, Byte KAG Graph Engine)',
        'Ask about his 4 peer-reviewed papers (NAACL 2025 ACL Anthology, LT-EDI 2023, Springer CCIS)',
        'Ask about his experience (Veelead Solutions, KESS, B.Tech AIDS) or full-time / B2B hiring options',
      ],
      citations: ['Scope Guard · Curated Portfolio KAG'],
      isOutOfScope: true,
      matchedNodes: [],
      hopTraces: [],
      actions: [
        { label: 'Explore Projects', station: 'systems' },
        { label: '1-Page CV', openCV: true },
        { label: 'Hire / B2B Page', station: 'commission', primary: true },
      ],
      latencyMs,
    };
  }

  // Ensure seed nodes exist even for open-ended bio prompts
  if (scores.size === 0) {
    scores.set('person:prethish', 5);
  }

  const seedIds = [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id]) => id);

  // Step 2: 1-to-2 Hop Knowledge Graph Subgraph Expansion
  const activeNodeIds = new Set<string>(seedIds);
  const hopTraces: KagHopTrace[] = [];
  const seenEdgeKey = new Set<string>();

  const recordEdge = (edge: KagEdge) => {
    const key = `${edge.from}|${edge.relation}|${edge.to}`;
    if (seenEdgeKey.has(key)) return;
    seenEdgeKey.add(key);
    const nFrom = kg.nodes.get(edge.from);
    const nTo = kg.nodes.get(edge.to);
    if (nFrom && nTo) {
      hopTraces.push({
        fromLabel: nFrom.label,
        relation: edge.relation,
        toLabel: nTo.label,
      });
    }
  };

  // Hop 1
  const hop1Seeds = [...activeNodeIds];
  for (const edge of kg.edges) {
    if (hop1Seeds.includes(edge.from) || hop1Seeds.includes(edge.to)) {
      // Prioritize high-signal semantic edges before generic person fan-out
      if (edge.from === 'person:prethish' && intent !== 'overview' && hopTraces.length >= 5) {
        continue;
      }
      activeNodeIds.add(edge.from);
      activeNodeIds.add(edge.to);
      recordEdge(edge);
    }
  }

  // Hop 2 (specifically follow VALIDATED_BY_PAPER / INFORMED_BY_RESEARCH / USES_TECH bridges)
  const hop2Snapshot = [...activeNodeIds];
  for (const edge of kg.edges) {
    if (
      (edge.relation === 'VALIDATED_BY_PAPER' ||
        edge.relation === 'INFORMED_BY_RESEARCH' ||
        (intent === 'skill_lookup' && edge.relation === 'USES_TECH')) &&
      (hop2Snapshot.includes(edge.from) || hop2Snapshot.includes(edge.to))
    ) {
      activeNodeIds.add(edge.from);
      activeNodeIds.add(edge.to);
      recordEdge(edge);
    }
  }

  // Step 3: Synthesize Grounded Answer from Retrieved Subgraph
  let headline = '';
  let paragraphs: string[] = [];
  let bullets: string[] = [];
  let actions: KagAction[] = [];

  const displayName = formatDisplayName(data.profile.name);

  if (intent === 'dragon_meta') {
    headline = 'Byte — Knowledge-Augmented Generation (KAG) Companion';
    paragraphs = [
      `I am Byte, ${displayName}'s studio companion powered by a client-side Knowledge-Augmented Generation (KAG) graph.`,
      'Instead of matching flat keywords, I link entities across Prethish’s projects, 4 peer-reviewed papers, career roles, and tech stack over 1–2 graph hops so relational questions stay 100% grounded.',
    ];
    bullets = [
      `${kg.nodes.size} typed entities and ${kg.edges.length} directed relations indexed live from portfolio data (SYS // 05)`,
      'Ask about his 5 AI systems, NAACL / Springer papers, Veelead Solutions & KESS tenure, or freelance/B2B hiring',
    ];
    actions = [
      { label: 'Explore Projects', station: 'systems' },
      { label: 'View 1-Page CV', openCV: true },
      { label: 'Hire / B2B Brief', station: 'commission', primary: true },
    ];
  } else if (intent === 'paper_project_bridge') {
    headline = 'Research-to-Production Graph Links';
    paragraphs = [
      `${displayName}'s commercial AI architectures directly build on his 4 peer-reviewed publications in ACL Anthology (NAACL 2025, LT-EDI) and Springer:`,
    ];
    bullets = [
      `AI Content Detection in Dravidian Languages (SYS // 04) <- VALIDATED_BY_PAPER -> DravidianLangTech NAACL 2025 (ACL // 2025.A) using XLM-RoBERTa-Large, mBERT, and TF-IDF (0.9298 F1 Tamil)`,
      `Multimodal Audio-Text Hate Speech Detection (SYS // 03) <- VALIDATED_BY_PAPER -> DravidianLangTech NAACL 2025 (ACL // 2025.B) fusing MFCC CNN audio features with XLM-RoBERTa-Large (0.6438 Macro F1, Rank #3 Tamil)`,
      `Additional Peer-Reviewed NLP: LT-EDI 2023 Depression Sign Detection (ACL // 2023.C, 92.99% dev acc) & Springer CCIS Vol. 2046 News Event Categorization (SPR // CCIS 2046)`,
    ];
    actions = [
      { label: 'Walk to Projects', station: 'systems' },
      { label: 'Walk to 4 Papers', station: 'research' },
      {
        label: 'Verify NAACL 2025 Paper',
        externalUrl: data.publications[0]?.url,
        primary: true,
      },
    ];
  } else if (intent === 'skill_lookup') {
    const rankedSkills = [...kg.nodes.values()]
      .filter((n) => n.type === 'Skill')
      .map((n) => {
        const sLow = n.label.toLowerCase();
        const sParts = sLow.split(/[^a-z0-9+#.-]+/).filter(Boolean);
        let sScore = 0;
        if (qLower.includes(sLow)) sScore += 12;
        for (const t of qTokens) {
          if (t.length < 3 && t !== 'ai' && t !== 'ml') continue;
          if (sParts.includes(t)) sScore += 6;
          else if (t.length >= 4 && sLow.includes(t)) sScore += 4;
          else if (n.keywords.includes(t)) sScore += 2;
        }
        return { node: n, score: sScore };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    if (rankedSkills.length > 0) {
      const targetSkill = rankedSkills[0].node;
      const connectedEdges = kg.edges.filter((e) => e.to === targetSkill.id);
      const connectedNodes = connectedEdges
        .map((e) => kg.nodes.get(e.from))
        .filter((n): n is KagNode => Boolean(n));

      headline = `Where Prethish Uses ${targetSkill.label}`;
      paragraphs = [
        `Graph traversal found ${connectedNodes.length} verified portfolio node${
          connectedNodes.length === 1 ? '' : 's'
        } connected to ${targetSkill.label} across production systems, industry roles, and published research:`,
      ];
      bullets = connectedNodes.map((n) => {
        const prefix = n.code ? `${n.type} (${n.code})` : n.type;
        return `${prefix}: ${n.label}`;
      });
      actions = [
        { label: 'Inspect Projects', station: 'systems' },
        { label: 'Inspect 4 Papers', station: 'research' },
        {
          label: `Hire for ${targetSkill.label} Build`,
          station: 'commission',
          hireGoal: `Project inquiry involving ${targetSkill.label}`,
          primary: true,
        },
      ];
    } else {
      const allSkills = [...kg.nodes.values()]
        .filter((n) => n.type === 'Skill')
        .map((n) => n.label);
      headline = 'Core AI, NLP & Full-Stack Capabilities';
      paragraphs = [
        `${data.profile.name} builds end-to-end AI systems spanning fine-tuned Transformer models, multimodal audio-text pipelines, and low-latency FastAPI + React web applications.`,
      ];
      bullets = [
        `Indexed Stack (${allSkills.length} technologies): ${allSkills.slice(0, 16).join(', ')}`,
      ];
      actions = [
        { label: 'Explore Projects', station: 'systems' },
        { label: 'Start Technical Brief', station: 'commission', primary: true },
      ];
    }
  } else if (intent === 'projects') {
    // Check if query targets one specific project
    const rankedProjects = data.projects
      .map((p) => ({
        proj: p,
        score: scores.get(`proj:${p.id}`) || 0,
      }))
      .sort((a, b) => b.score - a.score);

    const top = rankedProjects[0];
    const second = rankedProjects[1];
    const isSpecific = top && top.score >= (second ? second.score + 3 : 4);

    if (isSpecific) {
      const p = top.proj;
      const cleanTitle = cleanTempText(p.title) || p.title;
      const linkedPaperEdge = kg.edges.find(
        (e) =>
          e.from === `proj:${p.id}` &&
          (e.relation === 'VALIDATED_BY_PAPER' || e.relation === 'INFORMED_BY_RESEARCH')
      );
      const linkedPaper = linkedPaperEdge ? kg.nodes.get(linkedPaperEdge.to) : undefined;

      headline = `${p.code} · ${cleanTitle}`;
      paragraphs = [
        cleanTempText(p.problem),
        `Architecture: ${cleanTempText(p.architecture)}`,
      ];
      bullets = [
        `Pipeline: ${p.flowSteps.map((s) => `${s.title} (${s.detail})`).join(' -> ')}`,
        `Tech Stack: ${p.stack.join(', ')}`,
        ...(linkedPaper ? [`Peer-Reviewed Backing: ${linkedPaper.label}`] : []),
      ];
      actions = [
        { label: 'Open Projects Station', station: 'systems' },
        ...(linkedPaper?.url
          ? [{ label: 'Verify Backing Paper', externalUrl: linkedPaper.url }]
          : []),
        {
          label: 'Commission Similar System',
          station: 'commission',
          hireGoal: `Similar AI architecture to: ${cleanTitle}`,
          primary: true,
        },
      ];
    } else {
      headline = 'Engineered AI Systems & Architectures';
      paragraphs = [
        `${data.profile.name} focuses on production-ready Applied NLP, Trust & Safety detection, voice-of-customer sentiment, and enterprise RAG workflows:`,
      ];
      bullets = data.projects.map((p) => {
        const cleanTitle = cleanTempText(p.title) || p.title;
        return `${p.code} — ${cleanTitle} (${p.stack.slice(0, 3).join(', ')})`;
      });
      actions = [
        { label: 'Walk to Projects Rack', station: 'systems', primary: true },
        { label: 'Test Live Desk Probe', station: 'desk' },
      ];
    }
  } else if (intent === 'publications') {
    const rankedPubs = data.publications
      .map((pub) => ({
        pub,
        score: scores.get(`pub:${pub.id}`) || 0,
      }))
      .sort((a, b) => b.score - a.score);

    const top = rankedPubs[0];
    const second = rankedPubs[1];
    const isSpecific = top && top.score >= (second ? second.score + 3.5 : 5);

    if (isSpecific) {
      const pub = top.pub;
      headline = `${pub.code} · ${pub.year} Research Paper`;
      paragraphs = [pub.title, pub.summary];
      bullets = [
        `Venue: ${pub.venue}`,
        `Indexed in: ${pub.publisher}`,
        `Authors: ${pub.authors}`,
      ];
      actions = [
        { label: 'Open 4 Papers Pedestal', station: 'research' },
        { label: 'Verify Publication', externalUrl: pub.url, primary: true },
      ];
    } else {
      headline = '4 Verified Peer-Reviewed Publications';
      paragraphs = [
        `${data.profile.name} has co-authored 4 peer-reviewed NLP & ML papers indexed in the ACL Anthology (NAACL 2025 DravidianLangTech, LT-EDI 2023) and Springer CCIS:`,
      ];
      bullets = data.publications.map(
        (pub) => `${pub.code} (${pub.year}): ${pub.title}`
      );
      actions = [
        { label: 'Walk to 4 Papers', station: 'research', primary: true },
        {
          label: 'ACL Author Page',
          externalUrl: data.profile.scholarUrl,
        },
      ];
    }
  } else if (intent === 'experience_edu') {
    headline = 'Engineering Career & Academic Foundation';
    const currentExp = data.experience[0];
    const priorExp = data.experience[1];
    paragraphs = [
      currentExp && priorExp
        ? `${data.profile.name} serves as ${currentExp.role} at ${currentExp.company} (${currentExp.period}), following a full 1-year engineering tenure at ${priorExp.company} (${priorExp.period}).`
        : currentExp
        ? `${data.profile.name} serves as ${currentExp.role} at ${currentExp.company} (${currentExp.period}).`
        : `${data.profile.name} — ${data.profile.title}.`,
      `He earned his ${data.education.degree} from ${data.education.institution} (${data.education.period}), publishing 4 peer-reviewed papers during undergraduate research.`,
    ];
    bullets = [
      ...data.experience.map(
        (exp) => `${exp.company} (${exp.period}): ${cleanTempText(exp.summary)}`
      ),
      `${data.education.institution} (${data.education.period}): ${data.education.degree}`,
    ];
    actions = [
      { label: 'Walk to Career Wall', station: 'chronology' },
      { label: 'Open Printable 1-Page CV', openCV: true, primary: true },
    ];
  } else if (intent === 'hire_b2b') {
    headline = 'Freelance & Official B2B Engagement Tracks';
    paragraphs = [
      `${data.profile.name} is available for both milestone-based freelance builds and formal B2B engineering contracts or retainers.`,
    ];
    bullets = data.services.map(
      (s) =>
        `${s.audience} — ${s.title} (${cleanTempText(s.timeline) || s.timeline}): ${s.deliverables[0]}`
    );
    actions = [
      {
        label: 'Open Hire / B2B Desk',
        station: 'commission',
        primary: true,
      },
      { label: 'View 1-Page Executive CV', openCV: true },
    ];
  } else {
    // General Overview / Bio
    headline = `${data.profile.name} — ${data.profile.title}`;
    paragraphs = [
      cleanTempText(data.profile.shortBio),
      'He combines peer-reviewed NLP research (XLM-RoBERTa, multimodal audio-text fusion, stylometric AI detection) with production FastAPI + React application engineering.',
    ];
    bullets = [
      `Current Role: ${data.experience[0]?.role} at ${data.experience[0]?.company} (${data.experience[0]?.period})`,
      `Prior Tenure: ${data.experience[1]?.role} at ${data.experience[1]?.company}`,
      `Education: ${data.education.degree}, ${data.education.institution} (${data.education.period})`,
      `Research: 4 verified papers in ACL Anthology (NAACL 2025, LT-EDI) & Springer`,
    ];
    actions = [
      { label: 'Explore Projects', station: 'systems' },
      { label: '1-Page Executive CV', openCV: true },
      { label: 'Hire / B2B Inquiry', station: 'commission', primary: true },
    ];
  }

  // Optional Server-Side Gemini / LLM Endpoint Override (Zero exposed frontend keys)
  if (options?.llmEndpoint) {
    try {
      const subgraphContext = [...activeNodeIds]
        .slice(0, 8)
        .map((id) => kg.nodes.get(id)?.passage)
        .filter(Boolean);
      const res = await fetch(options.llmEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: qTrim,
          subgraphContext,
          hopTraces: hopTraces.slice(0, 8),
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { headline?: string; paragraphs?: string[]; bullets?: string[] };
        if (json.paragraphs?.length) {
          headline = json.headline || headline;
          paragraphs = json.paragraphs;
          bullets = json.bullets || bullets;
        }
      }
    } catch {
      // Clean fallback to deterministic local KAG synthesizer
    }
  }

  const matchedNodes = [...activeNodeIds]
    .map((id) => kg.nodes.get(id))
    .filter((n): n is KagNode => Boolean(n))
    .slice(0, 7)
    .map((n) => ({ id: n.id, type: n.type, label: n.label }));

  const citations = [...activeNodeIds]
    .map((id) => kg.nodes.get(id))
    .filter((n): n is KagNode => Boolean(n))
    .filter((n) => n.type !== 'Skill')
    .slice(0, 4)
    .map((n) => (n.code ? `${n.code} (${n.type})` : `${n.label} (${n.type})`));

  const latencyMs = Math.max(1, Math.round(performance.now() - t0));

  return {
    headline,
    paragraphs,
    bullets,
    citations: citations.length > 0 ? citations : ['Profile Record (Person)'],
    isOutOfScope: false,
    matchedNodes,
    hopTraces: hopTraces.slice(0, 6),
    actions,
    latencyMs,
  };
}
