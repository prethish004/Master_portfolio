export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  status: string;
  summary: string;
  highlights: string[];
  stack: string[];
  isTempDetails: boolean;
}

export interface ProjectFlowStep {
  stage: string;
  title: string;
  detail: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  category: string;
  problem: string;
  architecture: string;
  outcome: string;
  role: string;
  proofUrl?: string;
  proofLabel?: string;
  flowSteps: ProjectFlowStep[];
  stack: string[];
  formation: 'scanner' | 'cube' | 'helix' | 'beacon';
  isTemp: boolean;
  demoLink?: string;
}

export interface PublicationItem {
  id: string;
  code: string;
  title: string;
  venue: string;
  year: string;
  publisher: string;
  authors: string;
  summary: string;
  url: string;
  verified: boolean;
}

export interface ServiceOffering {
  id: string;
  code: string;
  audience: 'FREELANCE' | 'OFFICIAL BUSINESS';
  title: string;
  timeline: string;
  deliverables: string[];
  idealFor: string;
  engagementNote: string;
  isTempPricing: boolean;
}

export interface PortfolioData {
  profile: {
    name: string;
    initials: string;
    title: string;
    tagline: string;
    shortBio: string;
    availability: string;
    location: string;
    locationIsTemp: boolean;
    email: string;
    emailIsTemp: boolean;
    whatsappNumber: string; // Optional; leave empty until ready
    whatsappDisplayPlaceholder: string;
    githubUrl: string;
    linkedinUrl: string;
    scholarUrl: string;
    bookingUrl?: string;
    linksAreTemp: boolean;
  };
  education: {
    degree: string;
    shortCode: string;
    institution: string;
    period: string;
    notes: string;
    verified: boolean;
  };
  experience: ExperienceItem[];
  projects: ProjectItem[];
  publications: PublicationItem[];
  services: ServiceOffering[];
}

export const initialPortfolioData: PortfolioData = {
  profile: {
    name: 'PRETHISH G A',
    initials: 'G. A.',
    title: 'AI Application Developer & Applied NLP Researcher',
    tagline:
      'Building production AI applications, multi-agent & RAG workflows, multimodal speech/video pipelines, and peer-reviewed NLP systems.',
    shortBio:
      'AI Application Developer at Veelead Solutions with prior 1-year engineering tenure at Kongu Engineering and Software Services (KESS) and a B.Tech in Artificial Intelligence & Data Science from Kongu Engineering College (2021–2025). Co-author of 4 peer-reviewed papers in ACL Anthology (NAACL 2025 — 0.9298 F1 & 3rd Rank in Tamil Multimodal, LT-EDI 2023) and Springer CCIS, with 40 public repositories on GitHub (prethish004).',
    availability: 'OPEN TO FULL-TIME AI ROLES · FREELANCE & B2B',
    location: 'Erode, Tamil Nadu, India',
    locationIsTemp: false,
    email: 'prethish0409@gmail.com',
    emailIsTemp: false,
    whatsappNumber: '',
    whatsappDisplayPlaceholder: 'Direct Email / Inquiry Form Active',
    githubUrl: 'https://github.com/prethish004',
    linkedinUrl: 'https://www.linkedin.com/in/prethish-ga/',
    scholarUrl: 'https://aclanthology.org/people/p/prethish-g-a/',
    linksAreTemp: false,
  },
  education: {
    degree: 'B.Tech in Artificial Intelligence and Data Science (AIDS)',
    shortCode: 'AIDS // 2021–2025',
    institution: 'Kongu Engineering College, Erode',
    period: '2021 – 2025',
    notes:
      'Specialized in Transformer architectures, Natural Language Processing, multimodal deep learning, and applied machine learning. Published 4 peer-reviewed conference and workshop papers across ACL Anthology (NAACL 2025, LT-EDI 2023) and Springer CCIS (2024).',
    verified: true,
  },
  experience: [
    {
      id: 'exp-vered',
      company: 'Veelead Solutions',
      role: 'AI Application Developer',
      period: 'April 2026 – Present',
      status: 'CURRENT ROLE',
      summary:
        'Engineering production AI applications, LLM orchestration (Claude, Gemini), Agentic AI workflows (CrewAI, LangChain), and RAG pipelines (LlamaIndex) deployed on cloud infrastructure.',
      highlights: [
        'Designing modular Retrieval-Augmented Generation (RAG) and multi-agent services integrated into client web applications.',
        'Building end-to-end Python & React AI products with structured tool-calling, evaluation harnesses, and cloud deployment.',
        'Translating applied NLP and multimodal research directly into reliable production APIs for business stakeholders.',
      ],
      stack: ['Python', 'Claude / Gemini', 'CrewAI', 'LlamaIndex', 'React', 'AWS / Azure'],
      isTempDetails: false,
    },
    {
      id: 'exp-kess',
      company: 'Kongu Engineering and Software Services (KESS)',
      role: 'AI Application Developer (1 Year Tenure)',
      period: 'April 2025 – March 2026 (1 Year)',
      status: '1 YR EXPERIENCE',
      summary:
        'Developed and deployed production AI applications from architecture to AWS cloud hosting, including the flagship Voice-Based Restaurant Ordering System and automated test pipelines.',
      highlights: [
        'Built the Voice-Based Restaurant Ordering System combining NLP order parsing with conversational AI agents (live on Vercel).',
        'Managed full-stack AWS application hosting (frontend + backend), domain mapping, and Dockerized deployments.',
        'Implemented automated web scraping, backend data extraction, and end-to-end test automation with Selenium and TestSprite.',
      ],
      stack: ['Python', 'NLP', 'AI Agents', 'AWS', 'Docker', 'Selenium'],
      isTempDetails: false,
    },
  ],
  projects: [
    {
      id: 'proj-ai-detect',
      code: 'SYS // 01',
      title: 'AI Anime Dubbing Pipeline (v3) & FFmpeg Audio Swap Suite',
      category: 'MULTIMODAL SPEECH AI · VOICE CLONING',
      problem:
        'Multi-speaker video dubbing requires slow manual vocal separation, Japanese transcription, lip-synced translation, character voice cloning, and millisecond-accurate audio/video muxing across differing platform cuts.',
      architecture:
        'Multi-stage Python pipeline combining audio source separation, speaker diarization, word-level Japanese transcription, speech emotion detection, lip-synced English/Tamil/Tanglish script adaptation, voice cloning, and a Streamlit + FFmpeg millisecond audio-swap app.',
      outcome:
        'Automates a 7-stage multi-speaker dubbing workflow across English, Tamil, and Tanglish (github.com/prethish004/anime_dub_pipeline), paired with a Streamlit + FFmpeg sync utility (audio_swap_app) that eliminates keyframe cut drift and trailing audio loss.',
      role: 'Solo AI Pipeline & Application Engineer — end-to-end audio separation, speaker diarization, voice cloning orchestration, and Streamlit + FFmpeg UI.',
      proofUrl: 'https://github.com/prethish004/anime_dub_pipeline',
      proofLabel: 'GitHub · anime_dub_pipeline',
      flowSteps: [
        { stage: '01 SEPARATE', title: 'Vocal Split', detail: 'Dialogue / SFX' },
        { stage: '02 DIARIZE', title: 'ASR + Emotion', detail: 'Word Timestamps' },
        { stage: '03 ADAPT', title: 'Lip-Sync NLP', detail: 'EN / TA / Tanglish' },
        { stage: '04 MUX', title: 'Voice + FFmpeg', detail: 'ms-Accurate Sync' },
      ],
      stack: ['Python', 'PyTorch', 'FFmpeg', 'Streamlit', 'Voice Cloning', 'Diarization'],
      formation: 'scanner',
      isTemp: false,
      demoLink: 'https://github.com/prethish004/audio_swap_app',
    },
    {
      id: 'proj-sentiment',
      code: 'SYS // 02',
      title: 'Voice-Based Restaurant Ordering System',
      category: 'CONVERSATIONAL AI · FEATURED KESS PROJECT',
      problem:
        'High-volume restaurants and ordering kiosks experience slow manual menu browsing, queue bottlenecks, and order-entry errors during peak service hours.',
      architecture:
        'Conversational AI agent integrated with speech input, NLP intent and menu-entity extraction, interactive cart confirmation, and live web deployment.',
      outcome:
        'Shipped as a featured KESS production web application (live at voice-ordering-menu.vercel.app) — converts natural spoken orders into validated multi-item cart updates with real-time confirmation and zero manual menu scrolling.',
      role: 'AI Application Developer (KESS) — NLP order parser, AI agent workflow, and full-stack Vercel deployment.',
      proofUrl: 'https://voice-ordering-menu.vercel.app',
      proofLabel: 'Live Demo · Vercel',
      flowSteps: [
        { stage: '01 LISTEN', title: 'Voice Input', detail: 'Speech Capture' },
        { stage: '02 PARSE', title: 'NLP Extractor', detail: 'Items + Qty' },
        { stage: '03 AGENT', title: 'AI Agent', detail: 'Menu Validation' },
        { stage: '04 ORDER', title: 'Live Web UI', detail: 'Vercel Deploy' },
      ],
      stack: ['Python', 'AI Agents', 'NLP', 'React', 'Vercel', 'AWS'],
      formation: 'cube',
      isTemp: false,
      demoLink: 'https://github.com/prethish004/voice_ordering_menu',
    },
    {
      id: 'proj-multimodal',
      code: 'SYS // 03',
      title: 'Multimodal Audio-Text Hate Speech Detection (NAACL 2025)',
      category: 'MULTIMODAL AI · RANKED 3RD IN TAMIL',
      problem:
        'Text-only moderation misses hostile vocal tone and acoustic abuse in Tamil, Telugu, and Malayalam social media video and audio clips.',
      architecture:
        'Dual-branch multimodal fusion pairing XLM-RoBERTa-Large text encoders (83%–88% training accuracy) with CNN acoustic models over augmented MFCC spectrograms (88%–93% training accuracy).',
      outcome:
        'Achieved 0.6438 Macro F1 in Tamil (Ranked 3rd overall at DravidianLangTech@NAACL 2025), 0.3016 in Malayalam (Rank 12), and 0.1559 in Telugu (Rank 15).',
      role: 'Co-Author & Multimodal ML Engineer — MFCC audio feature pipeline, CNN acoustic modeling, and cross-modal evaluation.',
      proofUrl: 'https://aclanthology.org/2025.dravidianlangtech-1.113/',
      proofLabel: 'ACL Anthology (Rank 3)',
      flowSteps: [
        { stage: '01 MEDIA', title: 'Audio + Text', detail: 'TA / TE / ML' },
        { stage: '02 TEXT', title: 'XLM-RoBERTa', detail: '83–88% Acc' },
        { stage: '03 AUDIO', title: 'MFCC + CNN', detail: '88–93% Acc' },
        { stage: '04 FUSE', title: 'Moderation', detail: '0.6438 F1 (#3)' },
      ],
      stack: ['PyTorch', 'XLM-RoBERTa-Large', 'CNN', 'MFCC / Librosa', 'Python'],
      formation: 'helix',
      isTemp: false,
      demoLink: 'https://github.com/prethish004/Multimodal_Hate_Speech_Detection_in_Dravidian_languages',
    },
    {
      id: 'proj-enterprise-agent',
      code: 'SYS // 04',
      title: 'AI Content Detection in Dravidian Languages (NAACL 2025)',
      category: 'APPLIED NLP · 0.9298 F1 BENCHMARK',
      problem:
        'E-commerce platforms and publishers face synthetic LLM-generated product review flooding across Tamil and Malayalam where English-only AI detectors break down.',
      architecture:
        'Benchmarked TF-IDF, Count Vectorizer, BERT-base-multilingual-cased, and XLM-RoBERTa-Large contextual representations to classify human vs. AI-generated reviews.',
      outcome:
        'Achieved 0.9298 F1-score in Tamil (Ranked 8th) and 0.8797 F1-score in Malayalam (Ranked 11th) at DravidianLangTech@NAACL 2025.',
      role: 'Co-Author & Applied NLP Engineer — transformer fine-tuning, feature vectorization comparison, and benchmark reporting.',
      proofUrl: 'https://aclanthology.org/2025.dravidianlangtech-1.35/',
      proofLabel: 'ACL Anthology (0.93 F1)',
      flowSteps: [
        { stage: '01 INGEST', title: 'Reviews Text', detail: 'Tamil & Malayalam' },
        { stage: '02 VECTOR', title: 'TF-IDF + BERT', detail: 'mBERT Baseline' },
        { stage: '03 ENCODE', title: 'XLM-RoBERTa', detail: 'Large Fine-Tune' },
        { stage: '04 SCORE', title: 'Verdict', detail: '0.9298 F1 (#8)' },
      ],
      stack: ['PyTorch', 'XLM-RoBERTa-Large', 'mBERT', 'TF-IDF', 'Hugging Face'],
      formation: 'beacon',
      isTemp: false,
      demoLink: 'https://github.com/prethish004/Detecting-AI-generated-product-reviews-in-Dravidian-languages',
    },
    {
      id: 'proj-kag-observatory',
      code: 'SYS // 05',
      title: 'Byte KAG Graph Engine & Interactive 3D AI Observatory',
      category: 'KNOWLEDGE-AUGMENTED GENERATION · ZERO-HALLUCINATION',
      problem:
        'Standard LLM portfolio chatbots hallucinate credentials, incur per-query inference costs, and lack verifiable citations when technical hiring managers test edge-case questions.',
      architecture:
        'Typed client-side Entity-Relation Knowledge Graph (Person, Experience, Project, Publication, Skill, Service) with BM25-lite lexical scoring, 1–2 hop subgraph traversal, strict out-of-scope refusal guard, and a Three.js + GSAP 3D observatory UI.',
      outcome:
        'Delivers sub-5ms deterministic retrieval with zero API cost, explicit source-node citations on every reply, honest out-of-scope refusals, and live 3D constellation highlighting.',
      role: 'Architect & Full-Stack AI Engineer — KAG graph engine, stopword/intent retrieval pipeline, Three.js PBR observatory, and Playwright visual QA.',
      proofUrl: 'https://github.com/prethish004',
      proofLabel: 'Live in This Studio (Ask Byte)',
      flowSteps: [
        { stage: '01 PARSE', title: 'Intent + Tokens', detail: 'Stopword Guard' },
        { stage: '02 SCORE', title: 'BM25-Lite Rank', detail: 'Entity Matching' },
        { stage: '03 HOP', title: '1–2 Hop Graph', detail: 'Subgraph Trace' },
        { stage: '04 CITE', title: 'Grounded Reply', detail: 'Sub-5ms · 0 Cost' },
      ],
      stack: ['TypeScript', 'Knowledge Graph (KAG)', 'Three.js', 'GSAP', 'React'],
      formation: 'beacon',
      isTemp: false,
      demoLink: 'https://github.com/prethish004',
    },
  ],
  publications: [
    {
      id: 'pub-01',
      code: 'ACL // 2025.A',
      title: 'The_Deathly_Hallows@DravidianLangTech 2025: AI Content Detection in Dravidian Languages',
      venue: 'Proceedings of the Fifth Workshop on Speech, Vision, and Language Technologies for Dravidian Languages (NAACL 2025)',
      year: '2025',
      publisher: 'ACL Anthology (2025.dravidianlangtech-1.35)',
      authors: 'Kogilavani Shanmugavadivel, Malliga Subramanian, Vasantharan K, Prethish G A, Vijayakumaran S',
      summary:
        'Evaluated TF-IDF, Count Vectorizer, BERT-base-multilingual-cased, and XLM-RoBERTa-Large to detect AI-generated product reviews, achieving 0.9298 F1 in Tamil (Ranked 8th) and 0.8797 F1 in Malayalam (Ranked 11th).',
      url: 'https://aclanthology.org/2025.dravidianlangtech-1.35/',
      verified: true,
    },
    {
      id: 'pub-02',
      code: 'ACL // 2025.B',
      title: 'The_Deathly_Hallows@DravidianLangTech 2025: Multimodal Hate Speech Detection in Dravidian Languages',
      venue: 'Proceedings of the Fifth Workshop on Speech, Vision, and Language Technologies for Dravidian Languages (NAACL 2025)',
      year: '2025',
      publisher: 'ACL Anthology (2025.dravidianlangtech-1.113)',
      authors: 'Kogilavani Shanmugavadivel, Malliga Subramanian, Vasantharan K, Prethish G A, Santhosh S',
      summary:
        'Fused XLM-RoBERTa-Large text embeddings (83%–88% acc) with CNN MFCC audio models (88%–93% acc), achieving 0.6438 Macro F1 and 3rd Rank in Tamil multimodal hate speech detection.',
      url: 'https://aclanthology.org/2025.dravidianlangtech-1.113/',
      verified: true,
    },
    {
      id: 'pub-03',
      code: 'ACL // 2023.C',
      title: 'KEC_AI_NLP_DEP @ LT-EDI: Detecting Signs of Depression From Social Media Texts',
      venue: 'Proceedings of the Third Workshop on Language Technology for Equality, Diversity and Inclusion (LT-EDI)',
      year: '2023',
      publisher: 'ACL Anthology (2023.ltedi-1.46)',
      authors: 'Kogilavani Shanmugavadivel, Malliga Subramanian, Vasantharan K, Prethish G A, Sankar S, Sabari S',
      summary:
        'Evaluated Random Forest with Count Vectorizer and supervised ML classifiers on social media posts, achieving 92.99% development accuracy and 0.362 Macro F1 (Ranked 19th in shared task).',
      url: 'https://aclanthology.org/2023.ltedi-1.46/',
      verified: true,
    },
    {
      id: 'pub-04',
      code: 'SPR // CCIS 2046',
      title: 'Event Categorization from News Articles Using Machine Learning Techniques',
      venue: 'Communications in Computer and Information Science (CCIS, Vol. 2046, pp. 255–267)',
      year: '2024',
      publisher: 'Springer, Singapore (April 2024)',
      authors: 'Kogilavani Shanmugavadivel, Malliga Subramanian, K. Vasantharan, G. A. Prethish, S. Sankar',
      summary:
        'Designed an automated machine learning classification pipeline for categorizing unstructured news articles into structured event taxonomies under the SPELLL low-resource language proceedings.',
      url: 'https://doi.org/10.1007/978-3-031-58495-4_19',
      verified: true,
    },
  ],
  services: [
    {
      id: 'srv-mvp',
      code: 'ENGAGE // 01',
      audience: 'FREELANCE',
      title: 'End-to-End AI Web Application / SaaS MVP',
      timeline: '2 – 4 Weeks',
      deliverables: [
        'Full-stack React / TypeScript frontend + Python / FastAPI or Streamlit AI backend',
        'Custom LLM (Claude / Gemini), RAG (LlamaIndex), or CrewAI agent integration',
        'AWS / Vercel deployment, domain setup, API documentation, and full source handoff',
      ],
      idealFor: 'Founders, indie builders, and startups needing a working AI product shipped fast.',
      engagementNote: 'Milestone-based fixed scope — request custom quote via brief',
      isTempPricing: false,
    },
    {
      id: 'srv-nlp',
      code: 'ENGAGE // 02',
      audience: 'FREELANCE',
      title: 'Custom AI Detection, Multimodal & Speech Pipelines',
      timeline: '1 – 3 Weeks',
      deliverables: [
        'Fine-tuned Transformer (XLM-RoBERTa / mBERT) or audio/FFmpeg processing pipeline',
        'AI content detection, voice ordering, or automated dubbing/audio-sync workflows',
        'Benchmark report (F1, precision, recall, latency) + Dockerized deployment',
      ],
      idealFor: 'Platforms, media workflows, and SaaS teams needing higher accuracy than generic prompts.',
      engagementNote: 'Fixed-deliverable package — scoped to dataset & throughput',
      isTempPricing: false,
    },
    {
      id: 'srv-b2b',
      code: 'ENGAGE // 03',
      audience: 'OFFICIAL BUSINESS',
      title: 'Dedicated B2B AI Engineering & Technical Consulting',
      timeline: 'Monthly Retainer / Contract',
      deliverables: [
        'Private knowledge-base RAG, CrewAI / LangChain agents, and internal AI automation',
        'Integration into existing enterprise web stacks, AWS/Azure cloud, and QA automation',
        'NDA-compliant delivery, evaluation pipelines, and ongoing SLA maintenance',
      ],
      idealFor: 'Established companies, agencies, and engineering teams scaling production AI.',
      engagementNote: 'Official invoice, mutual NDA, and full IP handoff ready',
      isTempPricing: false,
    },
  ],
};
