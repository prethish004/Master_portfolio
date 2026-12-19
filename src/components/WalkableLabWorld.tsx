import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { studioSound } from '../utils/soundFx';
import {
  createDeepSpaceGalaxyTexture,
  createPersianRugTexture,
  createPlasterBumpTexture,
  createSlateDeckTextures,
  createSoftContactShadowTexture,
  createWindowSunbeamTexture,
  createWoodGrainBumpTexture,
} from '../utils/studioTextures';
import { buildPhoenix, buildStylizedCharacter } from '../utils/studioActors';

export type StationId = 'desk' | 'systems' | 'research' | 'chronology' | 'commission';

export interface StationMeta {
  id: StationId;
  code: string;
  tabLabel: string;
  shortLabel: string;
  previewHint: string;
  title: string;
  accentHex: string;
  objectPos: [number, number, number];
  hotspotPos: [number, number, number];
  standPos: [number, number, number];
  focusCamOffset: [number, number, number]; // Relative to standPos when focused
  faceAngle: number;
}

export const LAB_STATIONS: StationMeta[] = [
  {
    id: 'desk',
    code: '01',
    tabLabel: 'AI Desk',
    shortLabel: 'AI Workstation',
    previewHint: 'Live Signal Probe & Bio',
    title: 'Standing AI Computer Desk & Signal Probe',
    accentHex: '#c94426',
    objectPos: [0, 0, -2.55],
    hotspotPos: [0, 1.95, -2.55],
    standPos: [0, 0, -1.48],
    focusCamOffset: [1.55, 2.55, 3.65],
    faceAngle: Math.PI,
  },
  {
    id: 'systems',
    code: '02',
    tabLabel: 'Projects',
    shortLabel: 'Projects Rack',
    previewHint: '5 Production AI Systems',
    title: 'Engineered AI Detection & NLP Systems',
    accentHex: '#1f6e8c',
    objectPos: [-3.75, 0, -0.35],
    hotspotPos: [-3.55, 2.25, -0.35],
    standPos: [-2.35, 0, -0.35],
    focusCamOffset: [2.45, 2.65, 3.65],
    faceAngle: -Math.PI / 2,
  },
  {
    id: 'research',
    code: '03',
    tabLabel: '4 Papers',
    shortLabel: 'Papers Archive',
    previewHint: 'ACL NAACL & Springer',
    title: 'ACL Anthology & Springer Research Pedestals',
    accentHex: '#2a7b5c',
    objectPos: [3.75, 0, -0.35],
    hotspotPos: [3.65, 2.15, -0.35],
    standPos: [2.35, 0, -0.35],
    focusCamOffset: [1.15, 2.75, 4.15],
    faceAngle: Math.PI / 2,
  },
  {
    id: 'chronology',
    code: '04',
    tabLabel: 'Career',
    shortLabel: 'Experience Wall',
    previewHint: 'Veelead · KESS · AIDS 21–25',
    title: 'Veelead Solutions · KESS · B.Tech AIDS (21–25)',
    accentHex: '#c98218',
    objectPos: [-2.95, 0, 2.55],
    hotspotPos: [-2.95, 2.25, 2.55],
    standPos: [-1.95, 0, 1.65],
    focusCamOffset: [2.25, 2.65, 3.55],
    faceAngle: -Math.PI * 0.78,
  },
  {
    id: 'commission',
    code: '05',
    tabLabel: 'Hire / B2B',
    shortLabel: 'Hire / B2B Desk',
    previewHint: 'Freelance & B2B Brief',
    title: 'Freelance & Official Business Commissioning',
    accentHex: '#257a68',
    objectPos: [2.95, 0, 2.55],
    hotspotPos: [2.85, 2.38, 2.15],
    standPos: [1.95, 0, 1.65],
    focusCamOffset: [1.05, 2.65, 3.95],
    faceAngle: Math.PI * 0.78,
  },
];

export interface WorldKagNodeMeta {
  id: string;
  label: string;
  color: string;
  shape: 'ico' | 'box' | 'torus' | 'capsule' | 'sphere';
  pos: [number, number, number];
  station?: StationId;
  queryPrompt?: string;
  major: boolean;
}

export const WORLD_KAG_NODES: WorldKagNodeMeta[] = [
  // ABOVE ROOF / CENTRAL CROWN — Core AI Architecture & Research Constellation
  {
    id: 'proj:proj-enterprise-agent',
    label: '[KAG Core · NAACL 0.93 F1]',
    color: '#6ff7ff',
    shape: 'ico',
    pos: [0.05, 6.65, 0.45],
    station: 'systems',
    queryPrompt: 'Explain his AI Content Detection in Dravidian Languages benchmark',
    major: true,
  },
  {
    id: 'skill:bert',
    label: '[mBERT · XLM-RoBERTa]',
    color: '#7ef2e2',
    shape: 'box',
    pos: [2.6, 5.95, -5.8],
    station: 'desk',
    queryPrompt: 'Where does he use XLM-RoBERTa?',
    major: true,
  },
  {
    id: 'edu:kec',
    label: '[B.Tech AIDS · KEC 21–25]',
    color: '#f5d26b',
    shape: 'capsule',
    pos: [5.4, 5.15, -4.6],
    station: 'chronology',
    queryPrompt: 'Tell me about his B.Tech AIDS education at Kongu Engineering College',
    major: true,
  },

  // WEST / LEFT SIDE — Completed Flagship GitHub Projects & AI Stack (Luminous Seafoam-Cyan)
  {
    id: 'proj:proj-ai-detect',
    label: '[AI Anime Dubbing v3]',
    color: '#7ef2e2',
    shape: 'ico',
    pos: [-7.6, 3.85, -1.6],
    station: 'systems',
    queryPrompt: 'Explain his AI Anime Dubbing Pipeline and FFmpeg Audio Swap tool',
    major: true,
  },
  {
    id: 'proj:proj-multimodal',
    label: '[Multimodal · Rank #3]',
    color: '#7ef2e2',
    shape: 'ico',
    pos: [-8.2, 2.25, 2.4],
    station: 'systems',
    queryPrompt: 'Explain his Multimodal Audio-Text Hate Speech Detection paper and rank',
    major: true,
  },
  {
    id: 'skill:xlm-roberta',
    label: '[XLM-RoBERTa · NLP]',
    color: '#7ef2e2',
    shape: 'box',
    pos: [-10.4, 5.35, -3.1],
    station: 'desk',
    queryPrompt: 'Where does he use XLM-RoBERTa?',
    major: true,
  },
  {
    id: 'skill:pytorch',
    label: '[PyTorch · FFmpeg]',
    color: '#7ef2e2',
    shape: 'box',
    pos: [-10.6, 3.65, 1.1],
    station: 'systems',
    queryPrompt: 'Where does he use PyTorch and FFmpeg?',
    major: true,
  },
  {
    id: 'skill:aws',
    label: '[AWS · Docker · Vercel]',
    color: '#7ef2e2',
    shape: 'sphere',
    pos: [-6.6, 5.45, -5.2],
    station: 'chronology',
    queryPrompt: 'Tell me about his AWS, Docker, and cloud deployment experience',
    major: true,
  },
  {
    id: 'proj:proj-kag-observatory',
    label: '[Byte KAG · SYS // 05]',
    color: '#6ff7ff',
    shape: 'ico',
    pos: [-2.8, 7.15, -1.6],
    station: 'systems',
    queryPrompt: 'Explain Byte KAG Graph Engine and SYS // 05',
    major: true,
  },

  // EAST / RIGHT SIDE — 4 Verified ACL Anthology & Springer Papers (Warm Golden-Amber)
  {
    id: 'pub:pub-01',
    label: '[ACL 2025 · 0.9298 F1]',
    color: '#f5d26b',
    shape: 'torus',
    pos: [7.8, 4.35, -1.8],
    station: 'research',
    queryPrompt: 'Which projects are backed by published papers?',
    major: true,
  },
  {
    id: 'pub:pub-02',
    label: '[ACL 2025 · Tamil #3]',
    color: '#f5d26b',
    shape: 'torus',
    pos: [8.4, 2.55, 2.0],
    station: 'research',
    queryPrompt: 'Tell me about his NAACL 2025 Multimodal Hate Speech paper',
    major: true,
  },
  {
    id: 'pub:pub-03',
    label: '[LT-EDI 2023 · 93% Acc]',
    color: '#f5d26b',
    shape: 'box',
    pos: [10.6, 5.45, -0.4],
    station: 'research',
    queryPrompt: 'Tell me about his LT-EDI 2023 depression detection paper',
    major: true,
  },
  {
    id: 'pub:pub-04',
    label: '[Springer CCIS · 2046]',
    color: '#f5d26b',
    shape: 'sphere',
    pos: [9.8, 3.45, 4.3],
    station: 'research',
    queryPrompt: 'Tell me about his Springer CCIS news categorization paper',
    major: true,
  },

  // SOUTH / FRONT-RIGHT & FRONT-LEFT — Live Voice App, Career & Commissioning (Soft Rose-Coral)
  {
    id: 'proj:proj-sentiment',
    label: '[Voice Ordering · Live]',
    color: '#f08ca8',
    shape: 'ico',
    pos: [-6.8, 2.55, 5.8],
    station: 'systems',
    queryPrompt: 'Explain his Voice-Based Restaurant Ordering System',
    major: true,
  },
  {
    id: 'exp:exp-vered',
    label: '[Veelead Solutions · Now]',
    color: '#f08ca8',
    shape: 'capsule',
    pos: [6.4, 2.15, 5.6],
    station: 'chronology',
    queryPrompt: 'Tell me about his current role at Veelead Solutions and KESS',
    major: true,
  },
  {
    id: 'exp:exp-kess',
    label: '[KESS · 1 Yr Tenure]',
    color: '#f08ca8',
    shape: 'capsule',
    pos: [-3.4, 1.95, 7.8],
    station: 'chronology',
    queryPrompt: 'Tell me about his 1-year engineering tenure at KESS',
    major: true,
  },
  {
    id: 'srv:srv-b2b',
    label: '[Freelance · B2B Hire]',
    color: '#f08ca8',
    shape: 'ico',
    pos: [4.2, 3.15, 7.6],
    station: 'commission',
    queryPrompt: 'How can we hire him for freelance or B2B?',
    major: true,
  },
  {
    id: 'relay:n1',
    label: '',
    color: '#ffffff',
    shape: 'sphere',
    pos: [-4.2, 5.2, -6.4],
    major: false,
  },
  {
    id: 'relay:n2',
    label: '',
    color: '#ffffff',
    shape: 'sphere',
    pos: [4.8, 5.8, -6.2],
    major: false,
  },
  {
    id: 'relay:s1',
    label: '',
    color: '#ffffff',
    shape: 'sphere',
    pos: [3.4, 6.3, 6.9],
    major: false,
  },
];

interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const OBSTACLES: ObstacleBox[] = [
  { minX: -1.15, maxX: 1.15, minZ: -3.2, maxZ: -1.82 },
  { minX: 1.02, maxX: 1.72, minZ: -2.15, maxZ: -1.42 },
  { minX: -4.6, maxX: -2.95, minZ: -1.9, maxZ: 1.15 },
  { minX: 2.95, maxX: 4.5, minZ: -1.9, maxZ: 1.15 },
  { minX: -4.1, maxX: -1.95, minZ: 2.08, maxZ: 3.35 },
  { minX: 1.95, maxX: 4.1, minZ: 2.08, maxZ: 3.35 },
  { minX: -5.1, maxX: -4.15, minZ: -4.2, maxZ: -3.15 },
  { minX: 4.05, maxX: 5.05, minZ: -4.2, maxZ: -3.15 },
];

function createSunlitWoodFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e5d4bc';
  ctx.fillRect(0, 0, 1024, 1024);

  const plankTones = ['#e8d8c1', '#e0ceb4', '#eadbc6', '#decab0'];
  const plankW = 64;
  for (let x = 0; x < 1024; x += plankW) {
    const colIdx = Math.floor(x / plankW);
    for (let y = 0; y < 1024; y += 256) {
      const offset = (colIdx % 2) * 128;
      ctx.fillStyle = plankTones[(colIdx + Math.floor(y / 256)) % plankTones.length];
      ctx.fillRect(x, (y + offset) % 1024, plankW - 1, 254);
    }
  }

  ctx.strokeStyle = 'rgba(120, 92, 64, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += plankW) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }

  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(312, 340, 400, 320);
  ctx.strokeStyle = '#c94426';
  ctx.lineWidth = 4;
  ctx.strokeRect(322, 350, 380, 300);
  ctx.strokeStyle = '#1f6e8c';
  ctx.lineWidth = 2;
  ctx.strokeRect(332, 360, 360, 280);

  const cx = 512;
  const cy = 500;
  const paths: { to: [number, number]; color: string }[] = [
    { to: [512, 310], color: '#c94426' },
    { to: [230, 470], color: '#1f6e8c' },
    { to: [794, 470], color: '#2a7b5c' },
    { to: [290, 740], color: '#c98218' },
    { to: [734, 740], color: '#257a68' },
  ];

  ctx.lineWidth = 4;
  ctx.setLineDash([10, 10]);
  paths.forEach((p) => {
    ctx.strokeStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(p.to[0], p.to[1]);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  ctx.fillStyle = '#ebe4d6';
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9b0a0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#4a525a';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PGA STUDIO', cx, cy + 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createScreenTexture(
  header: string,
  accentHex: string,
  barColor2: string,
  lines: string[],
  barValues?: number[]
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#161d26';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 312);

  ctx.fillStyle = accentHex;
  ctx.fillRect(4, 4, 504, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(header, 18, 30);

  ctx.font = '15px monospace';
  lines.forEach((line, idx) => {
    ctx.fillStyle = idx === 0 ? '#7fe3b5' : '#eef2f6';
    ctx.fillText(line, 20, 76 + idx * 28);
  });

  if (barValues && barValues.length > 0) {
    barValues.forEach((v, i) => {
      const y = 206 + i * 32;
      ctx.fillStyle = '#273240';
      ctx.fillRect(20, y, 472, 16);
      ctx.fillStyle = i % 2 === 0 ? accentHex : barColor2;
      ctx.fillRect(20, y, Math.round(4.72 * v), 16);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#faf8f3';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#d0c8b8';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 1012, 244);

  const stripeColors = ['#c94426', '#1f6e8c', '#2a7b5c', '#c98218'];
  stripeColors.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.fillRect(26, 28 + idx * 50, 14, 46);
  });

  ctx.fillStyle = '#1b1f23';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('PRETHISH G. A.', 64, 106);

  ctx.fillStyle = '#1f6e8c';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('AI APPLICATION DEVELOPER  ·  NLP RESEARCH STUDIO', 66, 155);

  ctx.fillStyle = '#555e68';
  ctx.font = '600 21px monospace';
  ctx.fillText('VEELEAD SOLUTIONS · EX-KESS · B.TECH AIDS (2021-2025) · 4X PUBLISHED', 66, 202);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWhiteboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 420;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 768, 420);

  ctx.fillStyle = 'rgba(31, 110, 140, 0.14)';
  for (let x = 24; x < 768; x += 28) {
    for (let y = 24; y < 420; y += 28) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  ctx.fillStyle = '#1b1f23';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('PIPELINE // MULTIMODAL AI ARCHITECTURE', 28, 44);

  ctx.strokeStyle = '#1f6e8c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, 56);
  ctx.lineTo(560, 56);
  ctx.stroke();

  const boxes = [
    { x: 36, y: 108, w: 175, h: 92, title: 'INPUT STREAM', sub: 'TA / ML / EN Text', color: '#1f6e8c', bg: '#eef7fa' },
    { x: 266, y: 108, w: 205, h: 92, title: 'XLM-RoBERTa', sub: '+ Stylometry Vec', color: '#c94426', bg: '#fdf2ef' },
    { x: 526, y: 108, w: 205, h: 92, title: 'FASTAPI PROD', sub: 'High F1 | <20ms', color: '#2a7b5c', bg: '#eef8f3' },
  ];

  boxes.forEach((b) => {
    ctx.fillStyle = b.bg;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 3;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#1b1f23';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(b.title, b.x + 14, b.y + 38);
    ctx.fillStyle = '#4a525a';
    ctx.font = '15px monospace';
    ctx.fillText(b.sub, b.x + 14, b.y + 68);
  });

  ctx.strokeStyle = '#4a525a';
  ctx.lineWidth = 3;
  [
    [211, 154, 266, 154],
    [471, 154, 526, 154],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 - 10, y2 - 7);
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 10, y2 + 7);
    ctx.stroke();
  });

  ctx.fillStyle = '#1f6e8c';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('ACTIVE MILESTONES:', 36, 262);

  ctx.fillStyle = '#2c333a';
  ctx.font = '16px monospace';
  ctx.fillText('[x] 4x ACL Anthology & Springer Papers', 36, 295);
  ctx.fillText('[x] Veelead Solutions Production AI Apps', 36, 325);
  ctx.fillText('[>] Open for Freelance & B2B Projects', 36, 355);

  ctx.fillStyle = '#f6cf65';
  ctx.fillRect(465, 255, 120, 115);
  ctx.fillStyle = '#1b1f23';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('CLEAN UI', 480, 292);
  ctx.fillText('FAST API', 480, 318);
  ctx.fillText('REAL ROI', 480, 344);

  ctx.fillStyle = '#9fe0c3';
  ctx.fillRect(602, 255, 125, 115);
  ctx.fillStyle = '#1b1f23';
  ctx.fillText('WHATSAPP', 616, 292);
  ctx.fillText('& EMAIL', 616, 318);
  ctx.fillText('READY', 616, 344);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

function wrapAngleDiff(current: number, target: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export type StudioLightingMode = 'evening' | 'dusk' | 'daylight';

interface WalkableLabWorldProps {
  targetStation: StationId | null;
  activeStation: StationId;
  drawerOpen: boolean;
  chatOpen?: boolean;
  heroVisible?: boolean;
  worldOverview?: boolean;
  highlightedKagIds?: string[];
  lightingMode: StudioLightingMode;
  doorsOpen?: boolean;
  insideHouse?: boolean;
  mobileMoveVec: { x: number; z: number };
  onArriveStation: (station: StationId) => void;
  onNearStationChange: (station: StationId | null) => void;
  onStationClick: (station: StationId) => void;
  onDragonClick?: () => void;
  onKagNodeClick?: (node: WorldKagNodeMeta) => void;
  onToggleLighting?: () => void;
  onDoorsOpenChange?: (open: boolean) => void;
  onInsideHouseChange?: (inside: boolean) => void;
  onWebGLUnavailable?: () => void;
  onCharacterStatusChange?: (status: 'WORKING AT AI DESK' | 'WALKING' | 'INSPECTING STATION') => void;
}

export const WalkableLabWorld: React.FC<WalkableLabWorldProps> = ({
  targetStation,
  activeStation,
  drawerOpen,
  chatOpen = false,
  heroVisible = false,
  worldOverview = false,
  highlightedKagIds = [],
  lightingMode,
  doorsOpen = false,
  insideHouse = false,
  mobileMoveVec,
  onArriveStation,
  onNearStationChange,
  onStationClick,
  onDragonClick,
  onKagNodeClick,
  onToggleLighting,
  onDoorsOpenChange,
  onInsideHouseChange,
  onWebGLUnavailable,
  onCharacterStatusChange,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hotspotElsRef = useRef<Record<StationId, HTMLButtonElement | null>>({
    desk: null,
    systems: null,
    research: null,
    chronology: null,
    commission: null,
  });
  const kagLabelElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragonBubbleRef = useRef<HTMLButtonElement | null>(null);
  const dragonSpinRef = useRef(0);
  const phoenixRebirthTriggerRef = useRef<(() => void) | null>(null);
  const phoenixTapTimerRef = useRef<number | null>(null);
  const lastPhoenixTapRef = useRef(0);
  const [hoveringDragon, setHoveringDragon] = useState(false);
  const [phoenixPhaseLabel, setPhoenixPhaseLabel] = useState<'soaring' | 'napping' | 'rebirth'>('soaring');

  const callbacksRef = useRef({
    onArriveStation,
    onNearStationChange,
    onStationClick,
    onDragonClick,
    onKagNodeClick,
    onToggleLighting,
    onDoorsOpenChange,
    onInsideHouseChange,
    onCharacterStatusChange,
  });
  callbacksRef.current = {
    onArriveStation,
    onNearStationChange,
    onStationClick,
    onDragonClick,
    onKagNodeClick,
    onToggleLighting,
    onDoorsOpenChange,
    onInsideHouseChange,
    onCharacterStatusChange,
  };

  const controlRef = useRef({
    activeStation,
    drawerOpen,
    chatOpen,
    heroVisible,
    worldOverview,
    highlightedKagIds,
    hoveredKagId: null as string | null,
    wheelZoom: 1.0,
    lightingMode,
    doorsOpen,
    insideHouse,
    mobileMoveVec,
    walkGoal: null as { x: number; z: number; faceAngle?: number; stationId?: StationId } | null,
  });
  controlRef.current.activeStation = activeStation;
  controlRef.current.drawerOpen = drawerOpen;
  controlRef.current.chatOpen = chatOpen;
  controlRef.current.heroVisible = heroVisible;
  controlRef.current.worldOverview = worldOverview;
  controlRef.current.highlightedKagIds = highlightedKagIds;
  controlRef.current.lightingMode = lightingMode;
  controlRef.current.doorsOpen = doorsOpen;
  controlRef.current.insideHouse = insideHouse;
  controlRef.current.mobileMoveVec = mobileMoveVec;

  useEffect(() => {
    if (!targetStation) return;
    const st = LAB_STATIONS.find((s) => s.id === targetStation);
    if (st) {
      controlRef.current.walkGoal = {
        x: st.standPos[0],
        z: st.standPos[2],
        faceAngle: st.faceAngle,
        stationId: st.id,
      };
      // Excited pet dragon barrel-roll whenever flying to a new station!
      dragonSpinRef.current = Math.PI * 2;
    }
  }, [targetStation]);

  const triggerPhoenixRebirth = () => {
    if (phoenixTapTimerRef.current !== null) {
      window.clearTimeout(phoenixTapTimerRef.current);
      phoenixTapTimerRef.current = null;
    }
    lastPhoenixTapRef.current = 0;
    phoenixRebirthTriggerRef.current?.();
  };

  const triggerDragonPet = () => {
    const now = performance.now();
    if (now - lastPhoenixTapRef.current < 380) {
      triggerPhoenixRebirth();
      return;
    }
    lastPhoenixTapRef.current = now;
    if (phoenixTapTimerRef.current !== null) {
      window.clearTimeout(phoenixTapTimerRef.current);
    }
    phoenixTapTimerRef.current = window.setTimeout(() => {
      phoenixTapTimerRef.current = null;
      studioSound.playDragonChirp();
      dragonSpinRef.current = Math.PI * 2;
      callbacksRef.current.onDragonClick?.();
    }, 280);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    const disposableTexs: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposableGeos.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposableMats.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      disposableTexs.push(t);
      return t;
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x010102);
    scene.fog = new THREE.FogExp2(0x010102, 0.0035);

    let viewWidth = Math.max(1, container.clientWidth || window.innerWidth);
    let viewHeight = Math.max(1, container.clientHeight || window.innerHeight - 60);

    const computeFov = (w: number, h: number) => {
      const asp = w / Math.max(1, h);
      if (asp < 0.72) return 54;
      if (asp < 1.15) return 45;
      return 38;
    };

    const camera = new THREE.PerspectiveCamera(
      computeFov(viewWidth, viewHeight),
      viewWidth / viewHeight,
      0.1,
      160
    );
    camera.position.set(5.4, 9.6, 16.4);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      onWebGLUnavailable?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(viewWidth, viewHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    // PBR Studio Image-Based Lighting (RoomEnvironment IBL for realistic ceramic, wood & brass sheen)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = 0.52;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Procedural Tactile PBR Micro-Grain Maps + Deep-Space Galaxy Equirectangular Skybox
    const plasterBumpTex = trackTex(createPlasterBumpTexture());
    const woodBumpTex = trackTex(createWoodGrainBumpTexture());
    const contactShadowTex = trackTex(createSoftContactShadowTexture());
    const sunbeamTex = trackTex(createWindowSunbeamTexture());
    const galaxySkyTex = trackTex(createDeepSpaceGalaxyTexture());
    scene.background = galaxySkyTex;
    scene.backgroundIntensity = 1.0;

    // 3D Parallax Deep-Space Starfield (520 depth-distributed stars with realistic spectral tints)
    const STAR_COUNT = 520;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starColorsArr = new Float32Array(STAR_COUNT * 3);
    const starPalette = [
      new THREE.Color(0xfff8eb),
      new THREE.Color(0xffe1b0),
      new THREE.Color(0xc5e8f7),
      new THREE.Color(0xf2ba8c),
      new THREE.Color(0xffffff),
    ];
    let starSeed = 51923;
    const sRand = () => {
      starSeed = (starSeed * 16807) % 2147483647;
      return (starSeed - 1) / 2147483646;
    };
    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 22 + sRand() * 62;
      const theta = sRand() * Math.PI * 2;
      const phi = Math.acos(2 * sRand() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) * 0.72 + 2.0;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = starPalette[Math.floor(sRand() * starPalette.length)];
      starColorsArr[i * 3] = c.r;
      starColorsArr[i * 3 + 1] = c.g;
      starColorsArr[i * 3 + 2] = c.b;
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColorsArr, 3));
    const starField = new THREE.Points(
      starGeo,
      trackMat(
        new THREE.PointsMaterial({
          size: 0.24,
          vertexColors: true,
          transparent: true,
          opacity: 0.88,
          fog: false,
          sizeAttenuation: true,
        })
      )
    );
    scene.add(starField);

    // Distant AI Orbital Coordinate Rings in Deep Space (Subtle astronomical observatory framing)
    const distantSpaceRings: THREE.Mesh[] = [];
    [
      { rad: 16.8, tiltX: Math.PI / 2 + 0.14, tiltZ: 0.08, col: 0xd9a86c },
      { rad: 23.5, tiltX: Math.PI / 2 - 0.18, tiltZ: -0.12, col: 0x58b4d1 },
    ].forEach((cfg) => {
      const sRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(cfg.rad, 0.022, 8, 128)),
        trackMat(
          new THREE.MeshBasicMaterial({
            color: cfg.col,
            transparent: true,
            opacity: 0.2,
            fog: false,
          })
        )
      );
      sRing.rotation.x = cfg.tiltX;
      sRing.rotation.z = cfg.tiltZ;
      sRing.position.y = 1.2;
      scene.add(sRing);
      distantSpaceRings.push(sRing);
    });

    // =========================================================================
    // DYNAMIC STUDIO LIGHTING (SUNLIT DAYLIGHT <-> COZY EVENING STUDIO LAMP)
    // =========================================================================
    const hemi = new THREE.HemisphereLight(0xfffcf5, 0xd8cbb8, 1.12);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff3dc, 1.95);
    sunLight.position.set(-7.6, 11.2, 4.4);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 36;
    const d = 12.5;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.022;
    sunLight.shadow.radius = 2.6;
    scene.add(sunLight);

    const softFill = new THREE.DirectionalLight(0xeef6ff, 0.55);
    softFill.position.set(6.5, 6.2, 7.2);
    scene.add(softFill);

    const deskWarmLamp = new THREE.PointLight(0xffb86c, 1.6, 5.5);
    deskWarmLamp.position.set(0.55, 1.65, -2.22);
    scene.add(deskWarmLamp);

    const eveningRackLight = new THREE.PointLight(0x52b8cf, 0.0, 4.5);
    eveningRackLight.position.set(-3.0, 1.65, -0.35);
    scene.add(eveningRackLight);

    const eveningKioskLight = new THREE.PointLight(0xffc478, 0.0, 4.8);
    eveningKioskLight.position.set(2.55, 1.85, 2.25);
    scene.add(eveningKioskLight);

    // =========================================================================
    // REALISTIC TACTILE PBR ARCHITECTURAL MATERIALS
    // =========================================================================
    const matIvoryWall = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4efe5,
        roughness: 0.88,
        metalness: 0.01,
        bumpMap: plasterBumpTex,
        bumpScale: 0.012,
      })
    );
    const matSageAccentWall = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9e5dd,
        roughness: 0.86,
        metalness: 0.01,
        bumpMap: plasterBumpTex,
        bumpScale: 0.012,
      })
    );
    const matCharcoalTrim = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x262d35,
        roughness: 0.34,
        metalness: 0.68,
      })
    );
    const matSatinWhite = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfaf7f2,
        roughness: 0.3,
        metalness: 0.06,
        clearcoat: 0.22,
        clearcoatRoughness: 0.35,
      })
    );
    const matWarmOak = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb68152,
        roughness: 0.56,
        metalness: 0.04,
        bumpMap: woodBumpTex,
        bumpScale: 0.016,
      })
    );
    const matWalnut = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x765034,
        roughness: 0.54,
        metalness: 0.05,
        bumpMap: woodBumpTex,
        bumpScale: 0.016,
      })
    );
    const matCoral = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd44f34,
        roughness: 0.36,
        metalness: 0.06,
        clearcoat: 0.25,
        clearcoatRoughness: 0.32,
      })
    );
    const matTeal = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x217492,
        roughness: 0.34,
        metalness: 0.1,
        clearcoat: 0.25,
        clearcoatRoughness: 0.3,
      })
    );
    const matSage = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x338464, roughness: 0.44, metalness: 0.06 })
    );
    const matOchre = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xdc9729, roughness: 0.38, metalness: 0.14 })
    );
    const matSlateBlue = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x467098, roughness: 0.44, metalness: 0.08 })
    );
    const matTerracottaPot = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc5694d,
        roughness: 0.74,
        metalness: 0.02,
        bumpMap: plasterBumpTex,
        bumpScale: 0.015,
      })
    );
    const matLeafDark = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2b6848, roughness: 0.46, metalness: 0.04 })
    );
    const matLeafBright = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x489c6c, roughness: 0.42, metalness: 0.04 })
    );

    // =========================================================================
    // 1. STUDIO FLOOR, WALLS, WINDOW, SHELVES, WHITEBOARD & PLANTS
    // =========================================================================
    const floorTex = trackTex(createSunlitWoodFloorTexture());
    const floorMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: floorTex,
        bumpMap: woodBumpTex,
        bumpScale: 0.014,
        roughness: 0.48,
        metalness: 0.06,
      })
    );
    const floorMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(10.6, 8.6)),
      floorMat
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    floorMesh.name = 'walkable-floor';
    scene.add(floorMesh);

    // Subtle Sunbeam Light Pool from West Mullion Window across Birch Planks
    const windowSunbeamMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: sunbeamTex,
        color: 0xfff5db,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    const windowSunbeam = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(4.2, 2.5)),
      windowSunbeamMat
    );
    windowSunbeam.rotation.x = -Math.PI / 2;
    windowSunbeam.position.set(-2.95, 0.009, -1.95);
    scene.add(windowSunbeam);

    // Grounded Contact AO Shadow Decals under Key Furniture & Floating Island
    const matContactAO = trackMat(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    const addContactShadow = (sx: number, sz: number, w: number, h: number, y = 0.008) => {
      const sh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), matContactAO);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(sx, y, sz);
      scene.add(sh);
    };
    addContactShadow(0, -2.55, 2.8, 1.5); // Standing Desk
    addContactShadow(1.36, -1.78, 0.95, 0.95); // Ergonomic Chair
    addContactShadow(-3.78, -0.35, 1.85, 3.6); // Server Racks
    addContactShadow(3.78, -0.35, 1.65, 3.6); // 4 Research Pedestals
    addContactShadow(-2.95, 2.65, 2.3, 1.4); // Career Plinth
    addContactShadow(2.95, 2.65, 2.3, 1.4); // Hire Desk
    addContactShadow(-4.45, -3.55, 1.05, 1.05); // NW Planter
    addContactShadow(4.45, -3.55, 1.05, 1.05); // NE Planter

    // =========================================================================
    // ORBITAL OBSERVATORY DECK — BLACK-STEEL CONSERVATORY, CANTILEVERED SLATE
    // TERRACE, AMBER LED TRIM, UNDER-DECK TITANIUM TRUSS, SLIDING DOORS,
    // RETRACTABLE SKYLIGHT & CENTRAL HOLOGRAPHIC ARCHITECTURE TABLE
    // =========================================================================
    const matBlackSteel = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.28, metalness: 0.82 })
    );
    const matTitaniumTruss = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1c222b, roughness: 0.34, metalness: 0.86 })
    );
    const matGlassRoof = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd0e8f8,
        roughness: 0.08,
        metalness: 0.16,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const matGlassRailing = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xcce6f8,
        roughness: 0.08,
        metalness: 0.14,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    );
    const matAmberLed = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd7a1,
        emissive: 0xffa842,
        emissiveIntensity: 1.75,
        roughness: 0.2,
      })
    );
    const matCyanNode = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbef8ff,
        emissive: 0x4be8ff,
        emissiveIntensity: 1.85,
        roughness: 0.18,
      })
    );

    const slateTextures = createSlateDeckTextures();
    trackTex(slateTextures.map);
    trackTex(slateTextures.bumpMap);
    const matSlateDeck = trackMat(
      new THREE.MeshStandardMaterial({
        map: slateTextures.map,
        bumpMap: slateTextures.bumpMap,
        bumpScale: 0.02,
        roughness: 0.36,
        metalness: 0.22,
      })
    );
    const matPlanterBox = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.55, metalness: 0.35 })
    );

    // 1. Cantilevered Matte-Slate Observatory Terrace Slab (extends cleanly around glass conservatory)
    const deckW = 14.0;
    const deckD = 11.6;
    const deckZOffset = 0.15;
    const observatoryDeck = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(deckW, 0.34, deckD, 3, 0.04)),
      matSlateDeck
    );
    observatoryDeck.position.set(0, -0.2, deckZOffset);
    observatoryDeck.receiveShadow = true;
    scene.add(observatoryDeck);

    // Subtle dark brushed gunmetal bevel fascia wrapping the deck slab
    const deckFascia = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(deckW + 0.08, 0.14, deckD + 0.08, 2, 0.02)),
      matBlackSteel
    );
    deckFascia.position.set(0, -0.34, deckZOffset);
    scene.add(deckFascia);

    // 2. Recessed Warm-Amber Linear LED Perimeter Strip (leaves stair gap open on front-left)
    const ledY = -0.024;
    const halfW = deckW / 2 - 0.16;
    const northZ = deckZOffset - deckD / 2 + 0.16;
    const southZ = deckZOffset + deckD / 2 - 0.16;
    const stairCenterX = -2.85;
    const stairHalfW = 1.2;

    const addAmberStrip = (w: number, d: number, x: number, y: number, z: number) => {
      const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.026, d)), matAmberLed);
      strip.position.set(x, y, z);
      scene.add(strip);
    };
    // North, West, East full perimeter LED strips
    addAmberStrip(halfW * 2, 0.055, 0, ledY, northZ);
    addAmberStrip(0.055, southZ - northZ, -halfW, ledY, (northZ + southZ) / 2);
    addAmberStrip(0.055, southZ - northZ, halfW, ledY, (northZ + southZ) / 2);
    // South perimeter split cleanly around the illuminated entry steps
    const southLeftLen = stairCenterX - stairHalfW - -halfW;
    if (southLeftLen > 0.1) {
      addAmberStrip(southLeftLen, 0.055, -halfW + southLeftLen / 2, ledY, southZ);
    }
    const southRightStart = stairCenterX + stairHalfW;
    const southRightLen = halfW - southRightStart;
    if (southRightLen > 0.1) {
      addAmberStrip(southRightLen, 0.055, southRightStart + southRightLen / 2, ledY, southZ);
    }

    // Warm edge reflection lights so amber LEDs & warm interior visibly reflect on slate tiles
    const deckStepGlowLight = new THREE.PointLight(0xffa94d, 1.45, 5.5);
    deckStepGlowLight.position.set(stairCenterX, 0.42, southZ + 0.35);
    scene.add(deckStepGlowLight);

    const deckFrontRightGlow = new THREE.PointLight(0xffa447, 0.95, 5.2);
    deckFrontRightGlow.position.set(4.8, 0.38, southZ - 0.3);
    scene.add(deckFrontRightGlow);

    // 3. 3 Illuminated Cantilevered Entry Steps (Front-Left South Edge)
    for (let stIdx = 0; stIdx < 3; stIdx++) {
      const stepZ = southZ + 0.34 + stIdx * 0.36;
      const stepY = -0.14 - stIdx * 0.14;
      const stepTread = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(stairHalfW * 2, 0.12, 0.36, 2, 0.018)),
        matSlateDeck
      );
      stepTread.position.set(stairCenterX, stepY, stepZ);
      stepTread.castShadow = true;
      stepTread.receiveShadow = true;
      scene.add(stepTread);

      // Glowing amber under-lip LED strip on every step riser
      addAmberStrip(stairHalfW * 2 - 0.08, 0.032, stairCenterX, stepY + 0.058, stepZ + 0.17);
    }

    // 4. Minimal Tempered Glass & Dark-Steel Perimeter Guardrails
    const railH = 0.64;
    const railPostGeo = trackGeo(new THREE.BoxGeometry(0.042, railH, 0.042));
    const addRailingRun = (x1: number, z1: number, x2: number, z2: number) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const midX = (x1 + x2) / 2;
      const midZ = (z1 + z2) / 2;
      const angle = Math.atan2(dx, dz);

      const glassPane = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.02, railH - 0.08, len)),
        matGlassRailing
      );
      glassPane.position.set(midX, railH * 0.5 - 0.02, midZ);
      glassPane.rotation.y = angle;
      scene.add(glassPane);

      const topBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.038, 0.032, len + 0.04)),
        matBlackSteel
      );
      topBar.position.set(midX, railH - 0.02, midZ);
      topBar.rotation.y = angle;
      scene.add(topBar);

      const postCount = Math.max(2, Math.round(len / 2.2) + 1);
      for (let p = 0; p < postCount; p++) {
        const t = p / (postCount - 1);
        const post = new THREE.Mesh(railPostGeo, matBlackSteel);
        post.position.set(x1 + dx * t, railH * 0.5 - 0.03, z1 + dz * t);
        scene.add(post);
      }
    };

    const rX = halfW + 0.08;
    const rNorthZ = northZ - 0.08;
    const rSouthZ = southZ + 0.08;
    addRailingRun(-rX, rNorthZ, rX, rNorthZ); // North
    addRailingRun(-rX, rNorthZ, -rX, rSouthZ); // West
    addRailingRun(rX, rNorthZ, rX, rSouthZ); // East
    addRailingRun(-rX, rSouthZ, stairCenterX - stairHalfW, rSouthZ); // South-Left
    addRailingRun(stairCenterX + stairHalfW, rSouthZ, rX, rSouthZ); // South-Right

    // 5. Under-Deck Dark-Titanium Structural Space Truss + Cool-Cyan Status Micro-Nodes
    const trussGroup = new THREE.Group();
    const trussTopY = -0.38;
    const trussBotY = -1.24;
    const trussMidY = (trussTopY + trussBotY) / 2;
    const tW = deckW - 1.15;
    const tD = deckD - 1.15;
    const tHalfW = tW / 2;
    const tHalfD = tD / 2;

    // Lower titanium perimeter chords
    [
      { w: tW, h: 0.07, d: 0.07, x: 0, z: deckZOffset - tHalfD },
      { w: tW, h: 0.07, d: 0.07, x: 0, z: deckZOffset + tHalfD },
      { w: 0.07, h: 0.07, d: tD, x: -tHalfW, z: deckZOffset },
      { w: 0.07, h: 0.07, d: tD, x: tHalfW, z: deckZOffset },
      // Central cross-girders underneath deck
      { w: tW, h: 0.055, d: 0.055, x: 0, z: deckZOffset },
      { w: 0.055, h: 0.055, d: tD, x: 0, z: deckZOffset },
    ].forEach((b) => {
      const chord = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(b.w, b.h, b.d)),
        matTitaniumTruss
      );
      chord.position.set(b.x, trussBotY, b.z);
      trussGroup.add(chord);
    });

    const trussCyanNodes: { mesh: THREE.Mesh; phase: number }[] = [];
    const cyanNodeGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.055, 0.18));

    const addTrussFace = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      bays: number,
      phaseOffset: number
    ) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const totalLen = Math.hypot(dx, dz);
      const bayLen = totalLen / bays;
      const trussH = trussTopY - trussBotY;
      const diagLen = Math.hypot(bayLen, trussH);
      const diagPitch = Math.atan2(trussH, bayLen);
      const faceYaw = Math.atan2(dx, dz);

      for (let i = 0; i <= bays; i++) {
        const t = i / bays;
        const px = x1 + dx * t;
        const pz = z1 + dz * t;
        const strut = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.055, trussH, 0.055)),
          matTitaniumTruss
        );
        strut.position.set(px, trussMidY, pz);
        trussGroup.add(strut);

        if (i % 2 === 0) {
          const cNode = new THREE.Mesh(cyanNodeGeo, matCyanNode);
          cNode.position.set(px, trussBotY - 0.035, pz);
          trussGroup.add(cNode);
          trussCyanNodes.push({ mesh: cNode, phase: phaseOffset + i * 0.7 });
        }

        if (i < bays) {
          const mx = x1 + dx * ((i + 0.5) / bays);
          const mz = z1 + dz * ((i + 0.5) / bays);
          const diag = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.042, 0.042, diagLen)),
            matTitaniumTruss
          );
          diag.position.set(mx, trussMidY, mz);
          diag.rotation.order = 'YXZ';
          diag.rotation.y = faceYaw;
          diag.rotation.x = i % 2 === 0 ? diagPitch : -diagPitch;
          trussGroup.add(diag);
        }
      }
    };

    addTrussFace(-tHalfW, deckZOffset + tHalfD, tHalfW, deckZOffset + tHalfD, 6, 0.0);
    addTrussFace(-tHalfW, deckZOffset - tHalfD, tHalfW, deckZOffset - tHalfD, 6, 1.4);
    addTrussFace(-tHalfW, deckZOffset - tHalfD, -tHalfW, deckZOffset + tHalfD, 5, 2.8);
    addTrussFace(tHalfW, deckZOffset - tHalfD, tHalfW, deckZOffset + tHalfD, 5, 4.2);
    scene.add(trussGroup);

    // 6. Architectural Terrace Planter Boxes with Lush Sculpted Foliage
    const addArchitecturalPlanter = (px: number, pz: number, w: number, d: number, scale = 1.0) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, 0, pz);
      const box = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(w, 0.42, d, 2, 0.025)),
        matPlanterBox
      );
      box.position.y = 0.18;
      box.castShadow = true;
      pGroup.add(box);

      const soil = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(w - 0.08, 0.06, d - 0.08)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0x1b1612, roughness: 0.96 }))
      );
      soil.position.y = 0.37;
      pGroup.add(soil);

      for (let f = 0; f < 9; f++) {
        const ang = (f / 9) * Math.PI * 2 + px;
        const rad = 0.08 + (f % 3) * 0.11;
        const leafR = (0.14 + (f % 3) * 0.055) * scale;
        const leafY = 0.46 + (f % 4) * 0.14 * scale;
        const cluster = new THREE.Mesh(
          trackGeo(new THREE.DodecahedronGeometry(leafR, 1)),
          f % 2 === 0 ? matLeafDark : matLeafBright
        );
        cluster.scale.set(1.15, 0.85, 1.15);
        cluster.position.set(Math.cos(ang) * rad, leafY, Math.sin(ang) * rad);
        cluster.castShadow = true;
        pGroup.add(cluster);
      }
      scene.add(pGroup);
    };
    addArchitecturalPlanter(-6.1, 3.85, 0.92, 0.92, 1.15); // Front-left terrace palm
    addArchitecturalPlanter(6.1, 3.65, 0.92, 0.92, 1.12); // Front-right terrace palm
    addArchitecturalPlanter(1.35, 5.18, 1.25, 0.62, 0.82); // Front edge planter beside steps
    addArchitecturalPlanter(-6.1, -3.55, 0.88, 0.88, 1.05); // Back-left terrace greenery

    // 7. Matte Black-Steel Conservatory Columns, Glass Wall Bays & Pitched Retractable Skylight Roof
    const roofEaveY = 3.78;
    const roofPeakY = 4.46;

    // 4 Primary Corner Columns + Intermediate Structural Mullions
    [
      [-5.38, -4.38],
      [5.38, -4.38],
      [-5.38, 4.38],
      [5.38, 4.38],
      [-5.38, 0.0],
      [5.38, 0.0],
      [-1.4, 4.38],
      [2.1, 4.38],
    ].forEach(([cx, cz], idx) => {
      const colSize = idx < 4 ? 0.16 : 0.085;
      const col = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(colSize, roofEaveY, colSize)),
        matBlackSteel
      );
      col.position.set(cx, roofEaveY / 2, cz);
      col.castShadow = true;
      scene.add(col);
    });

    // Slim Perimeter Eave Beams
    [
      { w: 10.94, h: 0.12, d: 0.14, x: 0, y: roofEaveY, z: -4.38 },
      { w: 10.94, h: 0.12, d: 0.14, x: 0, y: roofEaveY, z: 4.38 },
      { w: 0.14, h: 0.12, d: 8.92, x: -5.38, y: roofEaveY, z: 0 },
      { w: 0.14, h: 0.12, d: 8.92, x: 5.38, y: roofEaveY, z: 0 },
    ].forEach((b) => {
      const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.w, b.h, b.d)), matBlackSteel);
      beam.position.set(b.x, b.y, b.z);
      scene.add(beam);
    });

    // Fixed Glass Curtain Wall Panels (South-Right & East Bays — keep interior crystal clear)
    const southRightGlass = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(6.75, roofEaveY - 0.14)),
      matGlassRoof
    );
    southRightGlass.position.set(1.98, roofEaveY / 2, 4.38);
    scene.add(southRightGlass);

    const eastGlass = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(8.7, roofEaveY - 0.14)),
      matGlassRoof
    );
    eastGlass.rotation.y = Math.PI / 2;
    eastGlass.position.set(5.38, roofEaveY / 2, 0);
    scene.add(eastGlass);

    // 8. Motorized Double Sliding Glass Entry Doors (Front-Left Opening at x = -2.85, z = 4.38)
    const doorW = 1.28;
    const doorH = 3.56;
    const createSlidingDoorPanel = () => {
      const grp = new THREE.Group();
      const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(doorW, doorH)), matGlassRoof);
      grp.add(pane);
      // Slim matte-black aluminum door frame
      const frameParts = [
        { w: doorW, h: 0.06, d: 0.05, x: 0, y: doorH / 2 },
        { w: doorW, h: 0.07, d: 0.05, x: 0, y: -doorH / 2 },
        { w: 0.06, h: doorH, d: 0.05, x: -doorW / 2, y: 0 },
        { w: 0.06, h: doorH, d: 0.05, x: doorW / 2, y: 0 },
      ];
      frameParts.forEach((fp) => {
        const fMesh = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(fp.w, fp.h, fp.d)),
          matBlackSteel
        );
        fMesh.position.set(fp.x, fp.y, 0);
        grp.add(fMesh);
      });
      return grp;
    };

    const slidingDoorLeft = createSlidingDoorPanel();
    const slidingDoorRight = createSlidingDoorPanel();
    const doorClosedLeftX = stairCenterX - doorW / 2;
    const doorClosedRightX = stairCenterX + doorW / 2;
    slidingDoorLeft.position.set(doorClosedLeftX, doorH / 2 + 0.06, 4.42);
    slidingDoorRight.position.set(doorClosedRightX, doorH / 2 + 0.06, 4.42);
    scene.add(slidingDoorLeft);
    scene.add(slidingDoorRight);

    // Invisible raycast hitboxes for interactive Click-Door & Click-House open/close
    const matInvisibleHit = trackMat(
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    const doorHitbox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.2, 3.85, 1.35)),
      matInvisibleHit
    );
    doorHitbox.position.set(stairCenterX, 1.85, 4.45);
    scene.add(doorHitbox);

    const houseHitbox = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.95, 4.45, 8.95)),
      matInvisibleHit
    );
    houseHitbox.position.set(0, 2.2, 0);
    scene.add(houseHitbox);

    // 9. Pitched Conservatory Glass Roof + Retractable Sliding Central Skylight Panels
    const roofSlopeRun = 4.38;
    const roofRise = roofPeakY - roofEaveY;
    const roofSlopeLen = Math.hypot(roofSlopeRun, roofRise);
    const roofPitchAngle = Math.atan2(roofRise, roofSlopeRun);

    // Central Ridge Beam
    const ridgeBeam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.88, 0.11, 0.14)),
      matBlackSteel
    );
    ridgeBeam.position.set(0, roofPeakY, 0);
    scene.add(ridgeBeam);

    // Rafter Ribs along pitched roof
    [-5.36, -2.68, 0, 2.68, 5.36].forEach((rx) => {
      [-1, 1].forEach((side) => {
        const rafter = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.08, 0.09, roofSlopeLen)),
          matBlackSteel
        );
        rafter.position.set(rx, (roofEaveY + roofPeakY) / 2, side * (roofSlopeRun / 2));
        rafter.rotation.x = side * roofPitchAngle;
        scene.add(rafter);
      });
    });

    // Fixed Outer Glass Roof Bays (West & East wings of the pitched roof)
    [-4.02, 4.02].forEach((bx) => {
      [-1, 1].forEach((side) => {
        const fixedPane = new THREE.Mesh(
          trackGeo(new THREE.PlaneGeometry(2.64, roofSlopeLen)),
          matGlassRoof
        );
        fixedPane.position.set(bx, (roofEaveY + roofPeakY) / 2, side * (roofSlopeRun / 2));
        fixedPane.rotation.x = -Math.PI / 2 + side * roofPitchAngle;
        scene.add(fixedPane);
      });
    });

    // Animated Retractable Central Skylight Roof Panels (glide outward when KAG / Byte is active!)
    const createSkylightPanel = (side: -1 | 1) => {
      const grp = new THREE.Group();
      const pane = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(5.26, roofSlopeLen - 0.08)),
        matGlassRoof
      );
      pane.rotation.x = -Math.PI / 2;
      grp.add(pane);
      const trimFront = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.32, 0.06, 0.07)),
        matBlackSteel
      );
      trimFront.position.set(0, 0.01, (roofSlopeLen - 0.08) / 2);
      grp.add(trimFront);
      const trimBack = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.32, 0.06, 0.07)),
        matBlackSteel
      );
      trimBack.position.set(0, 0.01, -(roofSlopeLen - 0.08) / 2);
      grp.add(trimBack);
      grp.position.set(0, (roofEaveY + roofPeakY) / 2 + 0.04, side * (roofSlopeRun / 2));
      grp.rotation.x = side * roofPitchAngle;
      return grp;
    };

    const skylightNorth = createSkylightPanel(-1);
    const skylightSouth = createSkylightPanel(1);
    scene.add(skylightNorth);
    scene.add(skylightSouth);

    // 10. Crimson-Gold Persian Rug + Central Holographic Architecture Table + Vertical Cyan KAG Beam
    const rugTex = trackTex(createPersianRugTexture());
    const persianRug = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(4.35, 3.15)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: rugTex,
          roughness: 0.92,
          metalness: 0.02,
        })
      )
    );
    persianRug.rotation.x = -Math.PI / 2;
    persianRug.position.set(0.05, 0.013, 0.45);
    persianRug.receiveShadow = true;
    scene.add(persianRug);

    const holoTableGroup = new THREE.Group();
    holoTableGroup.position.set(0.05, 0, 0.45);
    const htTop = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(2.08, 0.075, 1.38, 3, 0.02)),
      matWarmOak
    );
    htTop.position.y = 0.46;
    htTop.castShadow = true;
    htTop.receiveShadow = true;
    holoTableGroup.add(htTop);

    // Recessed cyan hologram projector surface on tabletop
    const htPad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.76, 1.06)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x3ce8ff,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    htPad.rotation.x = -Math.PI / 2;
    htPad.position.y = 0.502;
    holoTableGroup.add(htPad);

    [
      [-0.88, -0.54],
      [0.88, -0.54],
      [-0.88, 0.54],
      [0.88, 0.54],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.44, 0.06)), matBlackSteel);
      leg.position.set(lx, 0.22, lz);
      holoTableGroup.add(leg);
    });

    // Multi-tiered Luminous Cyan Wireframe Architectural Hologram (AI System Topology)
    const centerHoloGroup = new THREE.Group();
    centerHoloGroup.position.set(0, 0.54, 0);
    const matHoloWire = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x26e5ff,
        wireframe: true,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const matHoloCore = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x0b7fa6,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    const holoTowers: [number, number, number, number, number][] = [
      [0, 0, 0.34, 0.76, 0.34],
      [-0.36, -0.14, 0.24, 0.52, 0.24],
      [0.36, -0.1, 0.26, 0.58, 0.24],
      [-0.22, 0.28, 0.24, 0.42, 0.24],
      [0.24, 0.26, 0.22, 0.46, 0.22],
      [-0.58, 0.14, 0.18, 0.28, 0.18],
      [0.58, 0.16, 0.18, 0.32, 0.18],
      [0, -0.34, 0.22, 0.36, 0.2],
      [0.02, 0.42, 0.2, 0.24, 0.18],
    ];
    holoTowers.forEach(([tx, tz, tw, th, td]) => {
      const tGeo = trackGeo(new THREE.BoxGeometry(tw, th, td));
      const wire = new THREE.Mesh(tGeo, matHoloWire);
      wire.position.set(tx, th / 2, tz);
      centerHoloGroup.add(wire);
      const fill = new THREE.Mesh(tGeo, matHoloCore);
      fill.position.set(tx, th / 2, tz);
      centerHoloGroup.add(fill);
    });

    const centerHoloRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.76, 0.8, 40)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x6ff5ff,
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    centerHoloRing.rotation.x = -Math.PI / 2;
    centerHoloRing.position.y = 0.04;
    centerHoloGroup.add(centerHoloRing);

    const centerHoloLight = new THREE.PointLight(0x4be8ff, 2.2, 4.4);
    centerHoloLight.position.set(0, 0.55, 0);
    centerHoloGroup.add(centerHoloLight);

    holoTableGroup.add(centerHoloGroup);
    scene.add(holoTableGroup);

    // 11. Vertical Cyan Skylight-to-KAG-Core Data Beam (crisp, translucent cyan filament)
    const kagBeamHeight = 5.85;
    const kagBeamOuterMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x24e0ff,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const kagBeamCoreMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8ef5ff,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const kagBeamGroup = new THREE.Group();
    kagBeamGroup.position.set(0.05, 0.85 + kagBeamHeight / 2, 0.45);
    const kagBeamOuter = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05, 0.11, kagBeamHeight, 16, 1, true)),
      kagBeamOuterMat
    );
    const kagBeamCore = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.014, 0.02, kagBeamHeight, 10, 1, true)),
      kagBeamCoreMat
    );
    kagBeamGroup.add(kagBeamOuter);
    kagBeamGroup.add(kagBeamCore);
    scene.add(kagBeamGroup);

    // Cozy Standing Floor Lamp Inside Pavilion (Warm Tungsten Glow beside Desk)
    const floorLampGroup = new THREE.Group();
    floorLampGroup.position.set(-1.95, 0, -1.65);
    const flBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 16)),
      matBlackSteel
    );
    flBase.position.y = 0.02;
    floorLampGroup.add(flBase);
    const flPole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 1.56, 10)),
      matBlackSteel
    );
    flPole.position.y = 0.8;
    floorLampGroup.add(flPole);
    const flShade = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.16, 0.23, 0.36, 18, 1, false)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfff0d4,
          emissive: 0xffb35c,
          emissiveIntensity: 1.05,
          roughness: 0.65,
        })
      )
    );
    flShade.position.y = 1.62;
    floorLampGroup.add(flShade);
    const flLight = new THREE.PointLight(0xffb45c, 3.6, 8.2);
    flLight.position.set(0, 1.66, 0);
    floorLampGroup.add(flLight);
    scene.add(floorLampGroup);

    const northBaseboard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.65, 0.13, 0.045)),
      matSatinWhite
    );
    northBaseboard.position.set(0, 0.065, -4.21);
    scene.add(northBaseboard);

    const westBaseboard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.045, 0.13, 8.65)),
      matSatinWhite
    );
    westBaseboard.position.set(-5.21, 0.065, 0);
    scene.add(westBaseboard);

    const westWindowSill = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.38, 0.06, 2.24, 2, 0.012)),
      matWarmOak
    );
    westWindowSill.position.set(-5.35, 0.86, -2.15);
    westWindowSill.castShadow = true;
    scene.add(westWindowSill);

    const northWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.9, 3.7, 0.24)),
      matIvoryWall
    );
    northWall.position.set(0, 1.85, -4.35);
    northWall.receiveShadow = true;
    scene.add(northWall);

    const northBeam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.96, 0.14, 0.3)),
      matWarmOak
    );
    northBeam.position.set(0, 3.7, -4.33);
    scene.add(northBeam);

    // Exterior Oak-Slat Architectural Cladding on North Back Wall (for 360-degree Rear Orbit!)
    for (let extIdx = -7; extIdx <= 7; extIdx++) {
      const extSlat = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.11, 3.56, 0.06)),
        matWarmOak
      );
      extSlat.position.set(extIdx * 0.72, 1.82, -4.5);
      extSlat.castShadow = true;
      scene.add(extSlat);
    }

    const slatBacking = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.2, 3.4)),
      matSageAccentWall
    );
    slatBacking.position.set(-3.82, 1.72, -4.22);
    scene.add(slatBacking);

    for (let s = 0; s < 14; s++) {
      const slat = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.08, 3.35, 0.045)),
        matWarmOak
      );
      slat.position.set(-4.82 + s * 0.15, 1.72, -4.2);
      slat.castShadow = true;
      scene.add(slat);
    }

    [1.55, 2.28].forEach((sy, sIdx) => {
      const shelf = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(1.48, 0.055, 0.32, 2, 0.012)),
        matSatinWhite
      );
      shelf.position.set(-3.82, sy, -4.04);
      shelf.castShadow = true;
      scene.add(shelf);

      const bookPalette = [matCoral, matTeal, matOchre, matSage, matSlateBlue];
      for (let b = 0; b < 6; b++) {
        const bh = 0.22 + ((b + sIdx) % 3) * 0.04;
        const book = new THREE.Mesh(
          trackGeo(new RoundedBoxGeometry(0.055, bh, 0.22, 2, 0.008)),
          bookPalette[(b + sIdx * 2) % bookPalette.length]
        );
        book.position.set(-4.38 + b * 0.072, sy + 0.03 + bh / 2, -4.04);
        book.castShadow = true;
        scene.add(book);
      }

      if (sIdx === 0) {
        const miniPot = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.08, 0.065, 0.13, 14)),
          matTerracottaPot
        );
        miniPot.position.set(-3.3, sy + 0.09, -4.02);
        scene.add(miniPot);
        const miniFoliage = new THREE.Mesh(
          trackGeo(new THREE.DodecahedronGeometry(0.11, 1)),
          matLeafBright
        );
        miniFoliage.position.set(-3.3, sy + 0.21, -4.0);
        scene.add(miniFoliage);
      } else {
        const frame = new THREE.Mesh(
          trackGeo(new RoundedBoxGeometry(0.24, 0.28, 0.03, 2, 0.006)),
          matOchre
        );
        frame.position.set(-3.34, sy + 0.17, -4.06);
        frame.rotation.x = -0.12;
        scene.add(frame);
      }
    });

    const wallSignTex = trackTex(createWallSignTexture());
    const wallSignFrame = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(4.86, 1.28, 0.05, 3, 0.015)),
      matWarmOak
    );
    wallSignFrame.position.set(-0.2, 2.75, -4.22);
    wallSignFrame.castShadow = true;
    scene.add(wallSignFrame);

    const wallSign = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(4.74, 1.16)),
      trackMat(new THREE.MeshBasicMaterial({ map: wallSignTex }))
    );
    wallSign.position.set(-0.2, 2.75, -4.19);
    scene.add(wallSign);

    const wbTex = trackTex(createWhiteboardTexture());
    const wbFrame = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(2.28, 1.3, 0.05, 3, 0.015)),
      matWarmOak
    );
    wbFrame.position.set(3.48, 2.15, -4.21);
    wbFrame.castShadow = true;
    scene.add(wbFrame);

    const wbBoard = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.16, 1.18)),
      trackMat(new THREE.MeshBasicMaterial({ map: wbTex }))
    );
    wbBoard.position.set(3.48, 2.15, -4.18);
    scene.add(wbBoard);

    const westWallBottom = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 0.85, 8.9)),
      matIvoryWall
    );
    westWallBottom.position.set(-5.35, 0.425, 0);
    scene.add(westWallBottom);

    const westWallTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 0.45, 8.9)),
      matIvoryWall
    );
    westWallTop.position.set(-5.35, 3.475, 0);
    scene.add(westWallTop);

    const westWallNorthPillar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 2.4, 1.25)),
      matIvoryWall
    );
    westWallNorthPillar.position.set(-5.35, 2.05, -3.825);
    scene.add(westWallNorthPillar);

    const westWallSouthSpan = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 2.4, 5.55)),
      matSageAccentWall
    );
    westWallSouthSpan.position.set(-5.35, 2.05, 1.675);
    westWallSouthSpan.receiveShadow = true;
    scene.add(westWallSouthSpan);

    const windowGlassMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xd4ecfa, side: THREE.DoubleSide })
    );
    const windowPane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.1, 2.4)),
      windowGlassMat
    );
    windowPane.rotation.y = Math.PI / 2;
    windowPane.position.set(-5.35, 2.05, -2.15);
    scene.add(windowPane);

    [-2.85, -2.15, -1.45].forEach((mz) => {
      const vBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.3, 2.42, 0.05)),
        matCharcoalTrim
      );
      vBar.position.set(-5.35, 2.05, mz);
      scene.add(vBar);
    });
    [1.45, 2.05, 2.65].forEach((my) => {
      const hBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.3, 0.05, 2.12)),
        matCharcoalTrim
      );
      hBar.position.set(-5.35, my, -2.15);
      scene.add(hBar);
    });

    const eastRail = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.14, 0.28, 8.6, 2, 0.02)),
      matWarmOak
    );
    eastRail.position.set(5.32, 0.14, 0);
    scene.add(eastRail);

    const createStudioPlanter = (px: number, pz: number, scale = 1.0) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, 0, pz);
      pGroup.scale.setScalar(scale);

      const pot = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.33, 0.25, 0.52, 20)),
        matTerracottaPot
      );
      pot.position.y = 0.26;
      pot.castShadow = true;
      pGroup.add(pot);

      const soil = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 18)),
        matWalnut
      );
      soil.position.y = 0.5;
      pGroup.add(soil);

      const leafAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
      leafAngles.forEach((ang, i) => {
        const stemH = 0.46 + (i % 3) * 0.17;
        const stem = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.018, 0.024, stemH, 8)),
          matLeafDark
        );
        stem.position.set(Math.cos(ang) * 0.07, 0.5 + stemH / 2, Math.sin(ang) * 0.07);
        stem.rotation.z = Math.cos(ang) * -0.24;
        stem.rotation.x = Math.sin(ang) * 0.24;
        pGroup.add(stem);

        const leaf = new THREE.Mesh(
          trackGeo(new RoundedBoxGeometry(0.27, 0.03, 0.35, 3, 0.014)),
          i % 2 === 0 ? matLeafBright : matLeafDark
        );
        leaf.position.set(Math.cos(ang) * 0.21, 0.52 + stemH, Math.sin(ang) * 0.21);
        leaf.rotation.y = -ang;
        leaf.rotation.x = 0.32;
        leaf.castShadow = true;
        pGroup.add(leaf);
      });

      scene.add(pGroup);
    };

    createStudioPlanter(-4.65, -3.65, 1.1);
    createStudioPlanter(4.55, -3.55, 0.98);

    // Clickable Station Hitboxes & Floor Rings
    const interactiveStationMeshes: THREE.Object3D[] = [];
    const beaconRings: { id: StationId; ring: THREE.Mesh }[] = [];

    const registerStationHitbox = (
      id: StationId,
      pos: [number, number, number],
      size: [number, number, number]
    ) => {
      const meta = LAB_STATIONS.find((s) => s.id === id)!;
      const hitMesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(size[0], size[1], size[2])),
        trackMat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }))
      );
      hitMesh.position.set(pos[0], size[1] / 2, pos[2]);
      hitMesh.userData.stationId = id;
      scene.add(hitMesh);
      interactiveStationMeshes.push(hitMesh);

      const ring = new THREE.Mesh(
        trackGeo(new THREE.RingGeometry(0.42, 0.51, 32)),
        trackMat(
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(meta.accentHex),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.78,
          })
        )
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(meta.standPos[0], 0.016, meta.standPos[2]);
      scene.add(ring);
      beaconRings.push({ id, ring });
    };

    // =========================================================================
    // 5 PHYSICAL STATIONS
    // =========================================================================
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, 0, -2.55);
    scene.add(deskGroup);

    const deskTop = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(2.2, 0.075, 0.92, 4, 0.025)),
      matWarmOak
    );
    deskTop.position.y = 1.02;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    [-0.92, 0.92].forEach((lx) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 1.0, 0.09)), matSatinWhite);
      leg.position.set(lx, 0.5, 0);
      leg.castShadow = true;
      deskGroup.add(leg);
      const foot = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(0.15, 0.045, 0.72, 3, 0.015)),
        matSatinWhite
      );
      foot.position.set(lx, 0.022, 0);
      deskGroup.add(foot);
    });

    const standMat = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(1.15, 0.024, 0.75, 3, 0.01)),
      matSage
    );
    standMat.position.set(0, 0.012, 1.05);
    deskGroup.add(standMat);

    const mainScreenTex = trackTex(
      createScreenTexture(
        'AI DETECTION ENGINE // XLM-RoBERTa',
        '#c94426',
        '#2a7b5c',
        [
          '> model.eval()  # NAACL-2025.35',
          'batch_tokens: 512 | device: cuda:0',
          'synthetic_prob: 0.942 [VERIFIED]',
          'latency_p95: 18.4ms | status: LIVE',
        ],
        [94, 78]
      )
    );
    const monitorFrame1 = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.94, 0.55, 0.045, 3, 0.015)),
      matSatinWhite
    );
    monitorFrame1.position.set(-0.22, 1.45, -0.14);
    monitorFrame1.castShadow = true;
    deskGroup.add(monitorFrame1);

    const monitorScreen1 = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.87, 0.48)),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          map: mainScreenTex,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: mainScreenTex,
          emissiveIntensity: 0.62,
          roughness: 0.14,
          metalness: 0.05,
          clearcoat: 0.9,
          clearcoatRoughness: 0.12,
        })
      )
    );
    monitorScreen1.position.set(-0.22, 1.45, -0.115);
    deskGroup.add(monitorScreen1);

    const standNeck1 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 12)),
      matSatinWhite
    );
    standNeck1.position.set(-0.22, 1.18, -0.19);
    deskGroup.add(standNeck1);

    // Ceramic Espresso Mug & Studio Notebook on Standing Desk for Tactile Realism
    const mugBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.042, 0.038, 0.095, 16)),
      matCoral
    );
    mugBody.position.set(0.62, 1.1, 0.22);
    mugBody.castShadow = true;
    deskGroup.add(mugBody);

    const deskNotebook = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.24, 0.022, 0.31, 2, 0.005)),
      matCharcoalTrim
    );
    deskNotebook.position.set(-0.68, 1.07, 0.18);
    deskNotebook.rotation.y = 0.14;
    deskNotebook.castShadow = true;
    deskGroup.add(deskNotebook);

    const subScreenTex = trackTex(
      createScreenTexture(
        'SENTIMENT STREAM',
        '#1f6e8c',
        '#e09b2d',
        ['> multilingual_nlp: ON', 'polarity: +0.86 POS', 'code_mix: TA / EN'],
        [86, 64]
      )
    );
    const monitorGroup2 = new THREE.Group();
    monitorGroup2.position.set(0.56, 1.42, -0.06);
    monitorGroup2.rotation.y = -0.32;
    const monitorFrame2 = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.58, 0.45, 0.04, 3, 0.014)),
      matSatinWhite
    );
    monitorGroup2.add(monitorFrame2);
    const monitorScreen2 = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.52, 0.39)),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          map: subScreenTex,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: subScreenTex,
          emissiveIntensity: 0.58,
          roughness: 0.14,
          metalness: 0.05,
          clearcoat: 0.9,
          clearcoatRoughness: 0.12,
        })
      )
    );
    monitorScreen2.position.z = 0.022;
    monitorGroup2.add(monitorScreen2);
    deskGroup.add(monitorGroup2);

    const lampStem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.56, 10)),
      matCharcoalTrim
    );
    lampStem.position.set(0.95, 1.32, -0.22);
    lampStem.rotation.z = 0.25;
    deskGroup.add(lampStem);

    const lampArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.014, 0.016, 0.45, 10)),
      matCharcoalTrim
    );
    lampArm.position.set(0.74, 1.64, -0.14);
    lampArm.rotation.z = 1.18;
    deskGroup.add(lampArm);

    const matLampShade = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd95338,
        emissive: 0xff9340,
        emissiveIntensity: 0.12,
        roughness: 0.36,
      })
    );
    const lampShade = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.095, 0.14, 16)),
      matLampShade
    );
    lampShade.position.set(0.55, 1.68, -0.08);
    lampShade.rotation.z = 0.22;
    deskGroup.add(lampShade);

    const lampHitbox = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.24, 10, 10)),
      trackMat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }))
    );
    lampHitbox.position.set(0.68, 1.56, -2.68);
    scene.add(lampHitbox);

    const deskPad = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.76, 0.008, 0.32, 2, 0.004)),
      matCharcoalTrim
    );
    deskPad.position.set(-0.06, 1.06, 0.2);
    deskGroup.add(deskPad);

    const keyboard = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.42, 0.026, 0.15, 3, 0.008)),
      matSatinWhite
    );
    keyboard.position.set(-0.14, 1.072, 0.21);
    deskGroup.add(keyboard);

    const keyAccent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.03, 0.035)), matCoral);
    keyAccent.position.set(-0.29, 1.076, 0.17);
    deskGroup.add(keyAccent);

    const mug = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16)),
      matOchre
    );
    mug.position.set(0.45, 1.11, 0.24);
    deskGroup.add(mug);

    const pcTower = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.25, 0.5, 0.46, 4, 0.02)),
      matSatinWhite
    );
    pcTower.position.set(-0.88, 1.3, -0.08);
    pcTower.castShadow = true;
    deskGroup.add(pcTower);

    const gpuBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.36, 0.03)), matTeal);
    gpuBar.position.set(-0.75, 1.3, 0.14);
    deskGroup.add(gpuBar);

    const chairGroup = new THREE.Group();
    chairGroup.position.set(1.36, 0, -1.78);
    chairGroup.rotation.y = -0.68;
    scene.add(chairGroup);

    for (let c = 0; c < 5; c++) {
      const cAng = (c / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8)),
        matCharcoalTrim
      );
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = cAng;
      spoke.position.set(Math.cos(cAng) * 0.15, 0.07, Math.sin(cAng) * 0.15);
      chairGroup.add(spoke);
    }
    const chairPiston = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.42, 12)),
      matCharcoalTrim
    );
    chairPiston.position.y = 0.26;
    chairGroup.add(chairPiston);

    const chairSeat = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.48, 0.08, 0.46, 4, 0.03)),
      matTeal
    );
    chairSeat.position.y = 0.49;
    chairSeat.castShadow = true;
    chairGroup.add(chairSeat);

    const chairBack = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.44, 0.56, 0.06, 4, 0.025)),
      matTeal
    );
    chairBack.position.set(0, 0.82, -0.21);
    chairBack.rotation.x = -0.1;
    chairBack.castShadow = true;
    chairGroup.add(chairBack);

    const chairHeadrest = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.26, 0.13, 0.055, 3, 0.02)),
      matSatinWhite
    );
    chairHeadrest.position.set(0, 1.17, -0.24);
    chairGroup.add(chairHeadrest);

    [-0.25, 0.25].forEach((ax) => {
      const armRest = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(0.05, 0.035, 0.26, 2, 0.012)),
        matSatinWhite
      );
      armRest.position.set(ax, 0.68, -0.02);
      chairGroup.add(armRest);
    });

    registerStationHitbox('desk', [0, 0, -2.55], [2.2, 1.9, 1.1]);

    // Station 02: Projects
    const sysGroup = new THREE.Group();
    sysGroup.position.set(-3.75, 0, -0.35);
    scene.add(sysGroup);

    const towerAccents = [matTeal, matCoral, matSage];
    [-0.95, 0, 0.95].forEach((oz, idx) => {
      const rack = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(0.76, 2.02, 0.72, 4, 0.04)),
        matSatinWhite
      );
      rack.position.set(-0.15, 1.01, oz);
      rack.castShadow = true;
      sysGroup.add(rack);

      const frontFace = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(0.04, 1.84, 0.58, 2, 0.01)),
        matCharcoalTrim
      );
      frontFace.position.set(0.22, 1.01, oz);
      sysGroup.add(frontFace);

      for (let b = 0; b < 4; b++) {
        const led = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.03, 0.05, 0.44)),
          towerAccents[(b + idx) % towerAccents.length]
        );
        led.position.set(0.245, 0.52 + b * 0.36, oz);
        sysGroup.add(led);
      }
    });

    const holoPedestal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.34, 0.4, 0.85, 20)),
      matTeal
    );
    holoPedestal.position.set(0.55, 0.425, 0);
    holoPedestal.castShadow = true;
    sysGroup.add(holoPedestal);

    const holoScanner = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(0.32, 1)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x1f6e8c,
          emissive: 0x1f6e8c,
          emissiveIntensity: 0.25,
          wireframe: true,
        })
      )
    );
    holoScanner.position.set(0.55, 1.28, 0);
    sysGroup.add(holoScanner);

    registerStationHitbox('systems', [-3.75, 0, -0.35], [1.6, 2.2, 2.7]);

    // Station 03: Papers
    const pubGroup = new THREE.Group();
    pubGroup.position.set(3.75, 0, -0.35);
    scene.add(pubGroup);

    const archiveBase = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.95, 0.16, 2.65, 3, 0.02)),
      matWarmOak
    );
    archiveBase.position.set(0, 0.08, 0);
    pubGroup.add(archiveBase);

    const folioMaterials = [matCoral, matTeal, matSage, matOchre];
    [-0.9, -0.3, 0.3, 0.9].forEach((pz, idx) => {
      const pillar = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(0.46, 1.15, 0.44, 4, 0.025)),
        matSatinWhite
      );
      pillar.position.set(0, 0.65, pz);
      pillar.castShadow = true;
      pubGroup.add(pillar);

      const folio = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(0.34, 0.42, 0.06, 3, 0.012)),
        folioMaterials[idx]
      );
      folio.position.set(-0.04, 1.45, pz);
      folio.rotation.z = 0.28;
      folio.rotation.y = -Math.PI / 2;
      folio.castShadow = true;
      pubGroup.add(folio);
    });

    registerStationHitbox('research', [3.75, 0, -0.35], [1.4, 1.95, 2.7]);

    // Station 04: Career
    const expGroup = new THREE.Group();
    expGroup.position.set(-2.95, 0, 2.55);
    scene.add(expGroup);

    const expPlatform = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(2.15, 0.14, 1.05, 3, 0.02)),
      matWarmOak
    );
    expPlatform.position.y = 0.07;
    expGroup.add(expPlatform);

    const tiers = [
      { x: -0.68, h: 1.05, mat: matSlateBlue },
      { x: 0, h: 1.45, mat: matOchre },
      { x: 0.68, h: 1.9, mat: matCoral },
    ];
    tiers.forEach((t) => {
      const block = new THREE.Mesh(
        trackGeo(new RoundedBoxGeometry(0.52, t.h, 0.48, 4, 0.03)),
        t.mat
      );
      block.position.set(t.x, 0.14 + t.h / 2, 0);
      block.castShadow = true;
      expGroup.add(block);
    });

    registerStationHitbox('chronology', [-2.95, 0, 2.55], [2.2, 2.1, 1.2]);

    // Station 05: Hire / B2B
    const hireGroup = new THREE.Group();
    hireGroup.position.set(2.95, 0, 2.55);
    scene.add(hireGroup);

    const kioskCounter = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(1.75, 0.92, 0.85, 4, 0.035)),
      matSage
    );
    kioskCounter.position.y = 0.46;
    kioskCounter.castShadow = true;
    hireGroup.add(kioskCounter);

    const kioskTopOak = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(1.82, 0.07, 0.92, 3, 0.02)),
      matWarmOak
    );
    kioskTopOak.position.y = 0.95;
    hireGroup.add(kioskTopOak);

    const kioskTex = trackTex(
      createScreenTexture(
        'HIRE // FREELANCE & B2B',
        '#2a7b5c',
        '#e09b2d',
        ['> STATUS: AVAILABLE NOW', '+ AI SaaS / Web MVP', '+ Custom NLP & Detection', '+ WhatsApp & B2B Ready'],
        [100]
      )
    );
    const kioskScreenFrame = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.95, 0.62, 0.06, 3, 0.015)),
      matSatinWhite
    );
    kioskScreenFrame.position.set(0, 1.38, 0);
    kioskScreenFrame.rotation.y = -0.35;
    hireGroup.add(kioskScreenFrame);

    const kioskScreen = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.88, 0.55)),
      trackMat(new THREE.MeshBasicMaterial({ map: kioskTex }))
    );
    kioskScreen.position.set(-0.012, 1.38, 0.033);
    kioskScreen.rotation.y = -0.35;
    hireGroup.add(kioskScreen);

    const beaconDish = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.22, 0)), matOchre);
    beaconDish.position.set(0.62, 1.32, 0.15);
    hireGroup.add(beaconDish);

    registerStationHitbox('commission', [2.95, 0, 2.55], [1.9, 1.95, 1.1]);

    // =========================================================================
    // 2. SAMPLE 1 HARD-SURFACE DEVELOPER CHARACTER ("PRETHISH G. A.")
    // =========================================================================
    const actorTrackers = { geo: trackGeo, mat: trackMat };
    const charRig = buildStylizedCharacter(actorTrackers);
    const character = charRig.root;
    const bodyRoot = charRig.bodyRoot;
    const headPivot = charRig.headPivot;
    const leftLeg = charRig.leftLeg;
    const rightLeg = charRig.rightLeg;
    const leftArm = charRig.leftArm;
    const rightArm = charRig.rightArm;
    scene.add(character);

    // =========================================================================
    // 3. COMPANION PHOENIX (SOAR, SPIN, PERCH & NAP, DOUBLE-TAP ASH & REBIRTH)
    // =========================================================================
    const phoenixRig = buildPhoenix(actorTrackers);
    const dragonRoot = phoenixRig.root;
    const dragonBodyRoll = phoenixRig.bodyRoll;
    const phoenixBodyMesh = phoenixRig.bodyMeshGroup;
    const phoenixNeck = phoenixRig.neckPivot;
    const dHeadGroup = phoenixRig.headGroup;
    const dragonEyes = phoenixRig.eyes;
    const leftWing = phoenixRig.leftWing;
    const rightWing = phoenixRig.rightWing;
    const leftWingOuter = phoenixRig.leftWingOuter;
    const rightWingOuter = phoenixRig.rightWingOuter;
    const tailPivot = phoenixRig.tailPivot;
    const tailPlumes = phoenixRig.tailPlumes;
    const phoenixLegs = phoenixRig.legsPivot;
    const dragonHitbox = phoenixRig.hitbox;
    const dragonLanternLight = phoenixRig.auraLight;
    const phoenixEmissiveMats = phoenixRig.emissiveMats;
    const phoenixBaseEmissive = phoenixEmissiveMats.map((m) => m.emissiveIntensity);
    const ashPile = phoenixRig.ashPile;
    const ashCoalsMat = phoenixRig.ashCoalsMat;
    const rebirthBeamMat = phoenixRig.rebirthBeamMat;
    scene.add(dragonRoot);
    scene.add(ashPile);

    // 72-Particle Charcoal Ash & Molten Ember Burst System (Zero per-frame alloc!)
    const ASH_COUNT = 72;
    const ashPositions = new Float32Array(ASH_COUNT * 3);
    const ashColors = new Float32Array(ASH_COUNT * 3);
    const ashSeeds = new Float32Array(ASH_COUNT * 4); // [ang, radius, height, speed]
    for (let i = 0; i < ASH_COUNT; i++) {
      ashSeeds[i * 4] = (i / ASH_COUNT) * Math.PI * 2 + Math.random() * 0.45;
      ashSeeds[i * 4 + 1] = 0.14 + Math.random() * 0.72;
      ashSeeds[i * 4 + 2] = 0.35 + Math.random() * 1.45;
      ashSeeds[i * 4 + 3] = 0.65 + Math.random() * 0.85;
      const isEmber = i % 3 !== 0;
      ashColors[i * 3] = isEmber ? 1.0 : 0.34;
      ashColors[i * 3 + 1] = isEmber ? 0.56 + Math.random() * 0.34 : 0.32;
      ashColors[i * 3 + 2] = isEmber ? 0.12 : 0.31;
    }
    const ashGeo = trackGeo(new THREE.BufferGeometry());
    ashGeo.setAttribute('position', new THREE.BufferAttribute(ashPositions, 3));
    ashGeo.setAttribute('color', new THREE.BufferAttribute(ashColors, 3));
    const ashMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.088,
        vertexColors: true,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
    );
    const ashParticles = new THREE.Points(ashGeo, ashMat);
    ashParticles.visible = false;
    scene.add(ashParticles);

    // Autonomous Phoenix Behavior State Machine (Aerodynamic Flight Physics)
    type PhoenixState = 'soar' | 'descend' | 'nap' | 'takeoff' | 'ash_rebirth';
    const PERCHES = [
      { pos: new THREE.Vector3(0.76, 0.71, 0.96), floorY: 0.5, yaw: -0.45 }, // Center hologram table corner
      { pos: new THREE.Vector3(-0.84, 1.27, -2.24), floorY: 1.06, yaw: 0.35 }, // AI desk front-left corner
    ];
    let phoenixState: PhoenixState = 'soar';
    let phoenixStateTimer = 0;
    let phoenixFlightPhase = 0;
    let phoenixPerchIdx = 0;
    let phoenixAshPhase = 0;
    let phoenixAshPlayedSound = false;
    let phoenixRebirthPlayedSound = false;
    let phoenixGroundY = 0.02;
    const phoenixAnchor = new THREE.Vector3();
    const phoenixPrevPos = new THREE.Vector3().copy(dragonRoot.position);
    const phoenixVel = new THREE.Vector3(0, 0, 1);
    const phoenixDescendP0 = new THREE.Vector3();
    const phoenixDescendC1 = new THREE.Vector3();
    const phoenixDescendC2 = new THREE.Vector3();
    const phoenixTakeoffOrigin = new THREE.Vector3();
    const phoenixTakeoffDir = new THREE.Vector3(0, 0, 1);
    let phoenixDescendDuration = 2.6;
    const phoenixLastReported: { v: 'soaring' | 'napping' | 'rebirth' } = { v: 'soaring' };

    const evalFigure8 = (phase: number, out: THREE.Vector3) => {
      out.set(
        Math.sin(phase) * 3.05,
        2.05 + Math.sin(phase * 1.8) * 0.34,
        Math.sin(phase * 2.0) * 1.55 - 0.15
      );
      return out;
    };

    const syncFlightPhaseToPhoenix = () => {
      const pTest = new THREE.Vector3();
      const pNext = new THREE.Vector3();
      const fwdX = Math.sin(dragonRoot.rotation.y);
      const fwdZ = Math.cos(dragonRoot.rotation.y);
      let bestPhase = phoenixFlightPhase;
      let bestScore = Infinity;
      for (let i = 0; i < 32; i++) {
        const ph = (i / 32) * Math.PI * 2;
        evalFigure8(ph, pTest);
        evalFigure8(ph + 0.08, pNext);
        const dx = pNext.x - pTest.x;
        const dz = pNext.z - pTest.z;
        const len = Math.hypot(dx, dz) || 1;
        const dot = (dx / len) * fwdX + (dz / len) * fwdZ;
        const distSq = pTest.distanceToSquared(dragonRoot.position);
        const score = distSq + (1 - dot) * 3.2;
        if (score < bestScore) {
          bestScore = score;
          bestPhase = ph;
        }
      }
      phoenixFlightPhase = bestPhase;
    };

    const steerNoseAlongVelocity = (
      vx: number,
      vy: number,
      vz: number,
      stepDt: number,
      turnRate: number,
      pitchGain: number
    ) => {
      const horizSpeed = Math.hypot(vx, vz);
      if (horizSpeed > 0.08) {
        const desiredYaw = Math.atan2(vx, vz);
        const turnDelta = wrapAngleDiff(dragonRoot.rotation.y, desiredYaw);
        dragonRoot.rotation.y += turnDelta * Math.min(1, stepDt * turnRate);
        const targetBank = Math.max(-0.46, Math.min(0.46, -turnDelta * 2.0));
        dragonBodyRoll.rotation.z +=
          (targetBank - dragonBodyRoll.rotation.z) * Math.min(1, stepDt * 5.5);
        const pitchTarget = Math.max(
          -0.36,
          Math.min(0.32, -Math.atan2(vy, Math.max(0.35, horizSpeed)) * pitchGain)
        );
        dragonBodyRoll.rotation.x +=
          (pitchTarget - dragonBodyRoll.rotation.x) * Math.min(1, stepDt * 5.0);
      }
    };

    phoenixRebirthTriggerRef.current = () => {
      if (phoenixState === 'ash_rebirth' && phoenixAshPhase < 2.1) return;
      phoenixState = 'ash_rebirth';
      phoenixAshPhase = 0;
      phoenixAshPlayedSound = false;
      phoenixRebirthPlayedSound = false;
      phoenixAnchor.copy(dragonRoot.position);
      // Drop ash mound cleanly onto the floor or perch surface directly beneath Phoenix!
      const overTable =
        Math.abs(phoenixAnchor.x - 0.05) < 1.05 && Math.abs(phoenixAnchor.z - 0.45) < 0.72;
      const overDesk =
        Math.abs(phoenixAnchor.x) < 1.12 && Math.abs(phoenixAnchor.z + 2.55) < 0.5;
      phoenixGroundY = overTable ? 0.5 : overDesk ? 1.06 : 0.02;
      ashPile.position.set(phoenixAnchor.x, phoenixGroundY, phoenixAnchor.z);
      ashPile.visible = false;
      ashParticles.visible = true;
      dragonSpinRef.current = 0;
      studioSound.playDragonChirp();
    };

    // =========================================================================
    // 4. ROBIN-PAYOT-INSPIRED FLOATING SUNLIT MOTES & DRAGON SPARKLE TRAIL
    // =========================================================================
    const MOTE_COUNT = 55;
    const motePositions = new Float32Array(MOTE_COUNT * 3);
    for (let i = 0; i < MOTE_COUNT; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 9.5;
      motePositions[i * 3 + 1] = 0.4 + Math.random() * 2.9;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 7.5;
    }
    const moteGeo = trackGeo(new THREE.BufferGeometry());
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xe09b2d,
        size: 0.055,
        transparent: true,
        opacity: 0.55,
      })
    );
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Dragon Sparkle Trail (16 trailing points)
    const TRAIL_COUNT = 16;
    const trailPositions = new Float32Array(TRAIL_COUNT * 3);
    for (let i = 0; i < TRAIL_COUNT; i++) {
      trailPositions[i * 3] = dragonRoot.position.x;
      trailPositions[i * 3 + 1] = dragonRoot.position.y;
      trailPositions[i * 3 + 2] = dragonRoot.position.z;
    }
    const trailGeo = trackGeo(new THREE.BufferGeometry());
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xffa73b,
        size: 0.065,
        transparent: true,
        opacity: 0.68,
      })
    );
    const dragonTrail = new THREE.Points(trailGeo, trailMat);
    scene.add(dragonTrail);

    // Floor Click Reticle
    const reticleMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xc94426,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      })
    );
    const reticle = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.18, 0.25, 24)), reticleMat);
    reticle.rotation.x = -Math.PI / 2;
    reticle.position.y = 0.02;
    scene.add(reticle);

    // =========================================================================
    // 4B. 3D VOLUMETRIC PLANETARY KAG KNOWLEDGE-GRAPH CONSTELLATION
    //     (Glowing Ringed Orbs + Orbiting Moons + Gossamer Curved Space Arcs)
    // =========================================================================
    const kagWorldGroup = new THREE.Group();
    scene.add(kagWorldGroup);

    const kagNodeVecMap = new Map<string, THREE.Vector3>();
    const kagInteractiveMeshes: THREE.Mesh[] = [];
    const kagAnimatedNodes: {
      meta: WorldKagNodeMeta;
      group: THREE.Group;
      coreMat: THREE.MeshBasicMaterial;
      haloMat: THREE.MeshBasicMaterial;
      ringMesh: THREE.Mesh | null;
      moonPivot: THREE.Group | null;
      baseY: number;
      phase: number;
    }[] = [];

    WORLD_KAG_NODES.forEach((nMeta, idx) => {
      const posVec = new THREE.Vector3(nMeta.pos[0], nMeta.pos[1], nMeta.pos[2]);
      kagNodeVecMap.set(nMeta.id, posVec);

      const nodeGroup = new THREE.Group();
      nodeGroup.position.copy(posVec);
      kagWorldGroup.add(nodeGroup);

      // Luminous White-Tinted Planetary Core
      const coreRadius = nMeta.major ? 0.3 : 0.14;
      const coreMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: nMeta.major ? 0xffffff : nMeta.color,
          fog: false,
        })
      );
      const coreMesh = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(coreRadius, 18, 18)),
        coreMat
      );
      coreMesh.userData.kagNodeId = nMeta.id;
      nodeGroup.add(coreMesh);

      // Translucent Atmospheric Glow Halo Sphere
      const haloMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: nMeta.color,
          transparent: true,
          opacity: nMeta.major ? 0.34 : 0.24,
          fog: false,
          depthWrite: false,
        })
      );
      const haloMesh = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(nMeta.major ? 0.62 : 0.26, 18, 18)),
        haloMat
      );
      haloMesh.userData.kagNodeId = nMeta.id;
      nodeGroup.add(haloMesh);

      let ringMesh: THREE.Mesh | null = null;
      let moonPivot: THREE.Group | null = null;

      if (nMeta.major) {
        // Tilted Saturn-Like Planetary Ring
        ringMesh = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.84, 0.022, 10, 48)),
          trackMat(
            new THREE.MeshBasicMaterial({
              color: nMeta.color,
              transparent: true,
              opacity: 0.78,
              fog: false,
            })
          )
        );
        ringMesh.rotation.x = Math.PI * 0.42 + (idx % 3) * 0.14;
        ringMesh.rotation.y = (idx % 4) * 0.35;
        nodeGroup.add(ringMesh);

        // Tiny Orbiting Satellite Moon
        moonPivot = new THREE.Group();
        const moon = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.085, 10, 10)),
          trackMat(new THREE.MeshBasicMaterial({ color: nMeta.color, fog: false }))
        );
        moon.position.set(0.88, 0.12, 0);
        moonPivot.add(moon);
        nodeGroup.add(moonPivot);

        kagInteractiveMeshes.push(haloMesh);
      }

      kagAnimatedNodes.push({
        meta: nMeta,
        group: nodeGroup,
        coreMat,
        haloMat,
        ringMesh,
        moonPivot,
        baseY: posVec.y,
        phase: idx * 0.72,
      });
    });

    // 26 Floating White Starlight Sub-Nodes Clustered Around the 3D Constellation Dome
    let subSeed = 91823;
    const subRand = () => {
      subSeed = (subSeed * 16807) % 2147483647;
      return (subSeed - 1) / 2147483646;
    };
    const subNodeGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 10));
    const subNodeMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xf4f9ff, transparent: true, opacity: 0.85, fog: false })
    );
    const subPositions: THREE.Vector3[] = [];
    for (let s = 0; s < 26; s++) {
      const ang = (s / 26) * Math.PI * 2 + subRand() * 0.4;
      const rad = 7.4 + subRand() * 6.8;
      const sy = 2.0 + subRand() * 5.6;
      const sp = new THREE.Vector3(Math.cos(ang) * rad, sy, Math.sin(ang) * rad);
      subPositions.push(sp);
      const sm = new THREE.Mesh(subNodeGeo, subNodeMat);
      sm.position.copy(sp);
      kagWorldGroup.add(sm);
    }

    // Ultra-Fine Gossamer Curved 3D Constellation Arcs Sweeping Around & Above the Glass Pavilion
    const constellationPairs: [string, string, string][] = [
      ['proj:proj-enterprise-agent', 'skill:bert', '#7ef2e2'],
      ['proj:proj-enterprise-agent', 'skill:aws', '#7ef2e2'],
      ['proj:proj-enterprise-agent', 'proj:proj-kag-observatory', '#6ff7ff'],
      ['proj:proj-kag-observatory', 'skill:bert', '#6ff7ff'],
      ['proj:proj-enterprise-agent', 'proj:proj-ai-detect', '#7ef2e2'],
      ['proj:proj-enterprise-agent', 'pub:pub-01', '#f5d26b'],
      ['skill:bert', 'edu:kec', '#f5d26b'],
      ['skill:bert', 'relay:n2', '#dce9f5'],
      ['edu:kec', 'pub:pub-01', '#f5d26b'],
      ['proj:proj-ai-detect', 'skill:pytorch', '#7ef2e2'],
      ['proj:proj-ai-detect', 'skill:aws', '#7ef2e2'],
      ['proj:proj-ai-detect', 'proj:proj-multimodal', '#7ef2e2'],
      ['proj:proj-multimodal', 'skill:pytorch', '#7ef2e2'],
      ['proj:proj-multimodal', 'skill:xlm-roberta', '#7ef2e2'],
      ['proj:proj-multimodal', 'proj:proj-sentiment', '#f08ca8'],
      ['skill:xlm-roberta', 'relay:n1', '#dce9f5'],
      ['relay:n1', 'proj:proj-enterprise-agent', '#dce9f5'],
      ['relay:n2', 'pub:pub-03', '#f5d26b'],
      ['pub:pub-01', 'pub:pub-03', '#f5d26b'],
      ['pub:pub-01', 'pub:pub-02', '#f5d26b'],
      ['pub:pub-02', 'pub:pub-03', '#f5d26b'],
      ['pub:pub-02', 'pub:pub-04', '#f5d26b'],
      ['pub:pub-04', 'exp:exp-vered', '#f08ca8'],
      ['pub:pub-02', 'exp:exp-vered', '#f08ca8'],
      ['exp:exp-vered', 'srv:srv-b2b', '#f08ca8'],
      ['srv:srv-b2b', 'relay:s1', '#dce9f5'],
      ['relay:s1', 'proj:proj-enterprise-agent', '#dce9f5'],
      ['srv:srv-b2b', 'exp:exp-kess', '#f08ca8'],
      ['exp:exp-kess', 'proj:proj-sentiment', '#f08ca8'],
    ];

    const kagEdgeItems: {
      mat: THREE.LineBasicMaterial;
      fromId: string;
      toId: string;
    }[] = [];

    interface OutwardDataStream {
      curve: THREE.QuadraticBezierCurve3;
      color: THREE.Color;
      phaseOffset: number;
      speed: number;
    }
    const outwardStreams: OutwardDataStream[] = [];
    const STUDIO_CX = 0.05;
    const STUDIO_CZ = 0.45;
    const evalCurvePt = new THREE.Vector3();

    // Feed arcs connecting top of central skylight beam (0.05, 6.7, 0.45) to innermost KAG hubs
    const beamCrownVec = new THREE.Vector3(STUDIO_CX, 6.7, STUDIO_CZ);
    const hubFeedIds = [
      'proj:proj-kag-observatory',
      'proj:proj-enterprise-agent',
      'skill:bert',
      'proj:proj-ai-detect',
    ];
    hubFeedIds.forEach((hid, idx) => {
      const hv = kagNodeVecMap.get(hid);
      if (!hv) return;
      const mid = beamCrownVec.clone().add(hv).multiplyScalar(0.5);
      mid.y += 0.65;
      const curve = new THREE.QuadraticBezierCurve3(beamCrownVec, mid, hv);
      outwardStreams.push({
        curve,
        color: new THREE.Color(idx % 2 === 0 ? 0x6ff7ff : 0xffcb66),
        phaseOffset: idx * 0.27,
        speed: 0.22,
      });
    });

    for (const [idA, idB, col] of constellationPairs) {
      const vA = kagNodeVecMap.get(idA);
      const vB = kagNodeVecMap.get(idB);
      if (!vA || !vB) continue;
      const rA = Math.hypot(vA.x - STUDIO_CX, vA.z - STUDIO_CZ);
      const rB = Math.hypot(vB.x - STUDIO_CX, vB.z - STUDIO_CZ);
      const startVec = rA <= rB ? vA : vB;
      const endVec = rA <= rB ? vB : vA;
      const mid = startVec.clone().add(endVec).multiplyScalar(0.5);
      mid.y += 1.05;
      const curve = new THREE.QuadraticBezierCurve3(startVec, mid, endVec);
      const pts = curve.getPoints(28);
      const lineGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(pts));
      const lineMat = trackMat(
        new THREE.LineBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.34,
          fog: false,
        })
      );
      kagWorldGroup.add(new THREE.Line(lineGeo, lineMat));
      kagEdgeItems.push({ mat: lineMat, fromId: idA, toId: idB });

      outwardStreams.push({
        curve,
        color: new THREE.Color(col),
        phaseOffset: (outwardStreams.length * 0.37) % 1,
        speed: 0.14 + (outwardStreams.length % 4) * 0.018,
      });
    }

    // Connect a few starlight sub-nodes to their nearest major hub with whisper-thin threads
    const subEdgeMat = trackMat(
      new THREE.LineBasicMaterial({ color: 0xcfe0ef, transparent: true, opacity: 0.16, fog: false })
    );
    subPositions.forEach((sp, spIdx) => {
      let closest: THREE.Vector3 | null = null;
      let minD = Infinity;
      for (const nv of kagNodeVecMap.values()) {
        const dVal = sp.distanceTo(nv);
        if (dVal < minD) {
          minD = dVal;
          closest = nv;
        }
      }
      if (closest && minD < 7.5) {
        const mid = closest.clone().add(sp).multiplyScalar(0.5);
        mid.y += 0.45;
        const curve = new THREE.QuadraticBezierCurve3(closest, mid, sp);
        const pts = curve.getPoints(14);
        kagWorldGroup.add(
          new THREE.Line(trackGeo(new THREE.BufferGeometry().setFromPoints(pts)), subEdgeMat)
        );
        if (spIdx % 2 === 0) {
          outwardStreams.push({
            curve,
            color: new THREE.Color(spIdx % 4 === 0 ? 0x7ef2e2 : 0xf7d07a),
            phaseOffset: (spIdx * 0.19) % 1,
            speed: 0.11 + (spIdx % 3) * 0.015,
          });
        }
      }
    });

    // Single-draw-call Outward Data Flow Packet System (Center Beam Ascent + Multi-Orbit Streams)
    const BEAM_PACKET_COUNT = 10;
    const PACKET_TRAIL_STEPS = 3; // Head + 2 soft trailing glow nodes
    const totalPacketCount = BEAM_PACKET_COUNT + outwardStreams.length;
    const totalFlowVerts = totalPacketCount * PACKET_TRAIL_STEPS;
    const flowPositions = new Float32Array(totalFlowVerts * 3);
    const flowColors = new Float32Array(totalFlowVerts * 3);

    // Pre-assign static gradient vertex colors (bright head -> soft comet tail)
    for (let i = 0; i < BEAM_PACKET_COUNT; i++) {
      const isGold = i % 3 === 1;
      const r = isGold ? 1.0 : 0.42;
      const g = isGold ? 0.82 : 0.96;
      const b = isGold ? 0.36 : 1.0;
      for (let s = 0; s < PACKET_TRAIL_STEPS; s++) {
        const fade = s === 0 ? 1.0 : s === 1 ? 0.52 : 0.22;
        const vIdx = (i * PACKET_TRAIL_STEPS + s) * 3;
        flowColors[vIdx] = r * fade;
        flowColors[vIdx + 1] = g * fade;
        flowColors[vIdx + 2] = b * fade;
      }
    }
    for (let i = 0; i < outwardStreams.length; i++) {
      const c = outwardStreams[i].color;
      for (let s = 0; s < PACKET_TRAIL_STEPS; s++) {
        const fade = s === 0 ? 1.0 : s === 1 ? 0.5 : 0.2;
        const vIdx = ((BEAM_PACKET_COUNT + i) * PACKET_TRAIL_STEPS + s) * 3;
        flowColors[vIdx] = Math.min(1, c.r * 1.15) * fade;
        flowColors[vIdx + 1] = Math.min(1, c.g * 1.15) * fade;
        flowColors[vIdx + 2] = Math.min(1, c.b * 1.15) * fade;
      }
    }

    const dataFlowGeo = trackGeo(new THREE.BufferGeometry());
    dataFlowGeo.setAttribute('position', new THREE.BufferAttribute(flowPositions, 3));
    dataFlowGeo.setAttribute('color', new THREE.BufferAttribute(flowColors, 3));

    const flowSpriteCanvas = document.createElement('canvas');
    flowSpriteCanvas.width = 64;
    flowSpriteCanvas.height = 64;
    const fCtx = flowSpriteCanvas.getContext('2d')!;
    const fGrad = fCtx.createRadialGradient(32, 32, 1, 32, 32, 30);
    fGrad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    fGrad.addColorStop(0.32, 'rgba(255,255,255,0.72)');
    fGrad.addColorStop(0.7, 'rgba(255,255,255,0.18)');
    fGrad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    fCtx.fillStyle = fGrad;
    fCtx.fillRect(0, 0, 64, 64);
    const flowSpriteTex = new THREE.CanvasTexture(flowSpriteCanvas);
    flowSpriteTex.colorSpace = THREE.SRGBColorSpace;

    const dataFlowMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.32,
        map: flowSpriteTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    const dataFlowPoints = new THREE.Points(dataFlowGeo, dataFlowMat);
    dataFlowPoints.frustumCulled = false;
    kagWorldGroup.add(dataFlowPoints);

    // 2 Slow Concentric Expanding World Data Ripple Rings radiating outward from studio center
    const worldRippleGeo = trackGeo(new THREE.RingGeometry(0.975, 1.0, 72));
    const worldRipples = [0x58f4ff, 0xffbe54].map((col, idx) => {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      const mesh = new THREE.Mesh(worldRippleGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(STUDIO_CX, 0.72 + idx * 0.14, STUDIO_CZ);
      kagWorldGroup.add(mesh);
      return { mesh, mat, offset: idx * 0.5 };
    });

    // =========================================================================
    // 5. FLEXIBLE SPHERICAL CAMERA, EXPONENTIAL ZOOM, MULTI-TOUCH & RAYCASTING
    // =========================================================================
    const keys: Record<string, boolean> = {};
    const DEFAULT_AZIMUTH = 0.34;
    const DEFAULT_POLAR = 1.2; // Heroic 3/4 architectural elevation (radians from +Y pole)
    let targetAzimuth = DEFAULT_AZIMUTH;
    let currentAzimuth = DEFAULT_AZIMUTH;
    let targetPolar = DEFAULT_POLAR;
    let currentPolar = DEFAULT_POLAR;
    let currentZoom = controlRef.current.wheelZoom;
    let azimuthVel = 0;
    let polarVel = 0;

    const panTarget = new THREE.Vector3(0, 0, 0);
    const panCurrent = new THREE.Vector3(0, 0, 0);

    // Interior Walkthrough Camera State (when inside the house!)
    let targetInteriorYaw = -0.35;
    let currentInteriorYaw = -0.35;
    let targetInteriorPitch = 0.22;
    let currentInteriorPitch = 0.22;
    let targetInteriorDist = 3.15;
    let currentInteriorDist = 3.15;

    // GSAP Director Choreography Rig (Interruptible Cinematic Enter/Exit Shots)
    let directorActive = false;
    let directorTl: gsap.core.Timeline | null = null;
    const directorCam = { x: 0, y: 7.6, z: 21.4, lx: 0, ly: 1.25, lz: 0 };
    let prevInsideProp = controlRef.current.insideHouse;

    const setDoorsState = (open: boolean) => {
      controlRef.current.doorsOpen = open;
      callbacksRef.current.onDoorsOpenChange?.(open);
    };

    const setInsideState = (inside: boolean) => {
      controlRef.current.insideHouse = inside;
      callbacksRef.current.onInsideHouseChange?.(inside);
    };

    const runDirectorEnter = () => {
      directorTl?.kill();
      setDoorsState(true);
      azimuthVel = 0;
      polarVel = 0;
      directorActive = true;

      directorCam.x = camera.position.x;
      directorCam.y = camera.position.y;
      directorCam.z = camera.position.z;
      directorCam.lx = camLookCurrent.x;
      directorCam.ly = camLookCurrent.y;
      directorCam.lz = camLookCurrent.z;

      // Welcome gesture: Byte hovers attentively facing you & character steps near center rug
      controlRef.current.walkGoal = { x: -0.95, z: 1.65, faceAngle: 0.4 };

      directorTl = gsap.timeline({
        onComplete: () => {
          directorActive = false;
          targetInteriorYaw = -0.32;
          currentInteriorYaw = -0.32;
          targetInteriorPitch = 0.22;
          currentInteriorPitch = 0.22;
          targetInteriorDist = 3.1;
          currentInteriorDist = 3.1;
        },
      });

      // Beat 1: Glide down to threshold eye-level outside the glowing steps
      directorTl.to(directorCam, {
        x: stairCenterX,
        y: 2.32,
        z: 8.35,
        lx: 0.05,
        ly: 1.32,
        lz: 0.45,
        duration: 0.58,
        ease: 'power2.inOut',
      });

      // Beat 2: Smooth dolly straight through the parted glass doors into the studio
      directorTl.to(directorCam, {
        x: -1.85,
        y: 2.15,
        z: 3.15,
        lx: 0.05,
        ly: 1.15,
        lz: -0.25,
        duration: 0.92,
        ease: 'power3.out',
      });
    };

    const stationById = new Map<StationId, StationMeta>(LAB_STATIONS.map((s) => [s.id, s]));
    const kagNodeById = new Map<string, WorldKagNodeMeta>(WORLD_KAG_NODES.map((n) => [n.id, n]));
    const majorKagNodes = WORLD_KAG_NODES.filter((n) => n.major && n.label);
    const interactiveTargetsOpen: THREE.Object3D[] = [
      lampHitbox,
      doorHitbox,
      ...interactiveStationMeshes,
    ];
    const interactiveTargetsClosed: THREE.Object3D[] = [
      lampHitbox,
      doorHitbox,
      houseHitbox,
      ...interactiveStationMeshes,
    ];

    const cancelDirector = () => {
      if (!directorActive && !directorTl) return;
      directorTl?.kill();
      directorTl = null;
      directorActive = false;

      if (controlRef.current.insideHouse) {
        const dx = camera.position.x - character.position.x;
        const dz = camera.position.z - character.position.z;
        const dist = Math.max(1.9, Math.min(5.05, Math.hypot(dx, dz)));
        targetInteriorDist = dist;
        currentInteriorDist = dist;
        const yaw = Math.atan2(dx, dz);
        targetInteriorYaw = yaw;
        currentInteriorYaw = yaw;
        const rawSin = Math.max(-0.99, Math.min(0.99, (camera.position.y - 1.48) / (dist * 0.9)));
        const pitch = Math.max(0.06, Math.min(0.62, Math.asin(rawSin)));
        targetInteriorPitch = pitch;
        currentInteriorPitch = pitch;
      } else {
        const aspectNow = viewWidth / Math.max(1, viewHeight);
        const aspectZNow = Math.min(1.56, Math.max(1.0, 1.34 / Math.max(0.42, aspectNow)));
        const ox = camera.position.x - camLookCurrent.x;
        const oy = camera.position.y - camLookCurrent.y;
        const oz = camera.position.z - camLookCurrent.z;
        const rad = Math.max(0.1, Math.hypot(ox, oy, oz));
        const zVal = Math.max(0.34, Math.min(2.65, rad / (22.8 * aspectZNow)));
        const vBias = viewWidth < 768 ? 1.1 : 1.25;
        panTarget.set(camLookCurrent.x, camLookCurrent.y - vBias, camLookCurrent.z);
        panCurrent.copy(panTarget);
        const az = Math.atan2(ox, oz);
        targetAzimuth = az;
        currentAzimuth = az;
        const pol = Math.max(0.32, Math.min(1.42, Math.acos(Math.max(-1, Math.min(1, oy / rad)))));
        targetPolar = pol;
        currentPolar = pol;
        controlRef.current.wheelZoom = zVal;
        currentZoom = zVal;
      }
    };

    const runDirectorExit = () => {
      directorTl?.kill();
      setDoorsState(true);
      azimuthVel = 0;
      polarVel = 0;
      directorActive = true;

      directorCam.x = camera.position.x;
      directorCam.y = camera.position.y;
      directorCam.z = camera.position.z;
      directorCam.lx = camLookCurrent.x;
      directorCam.ly = camLookCurrent.y;
      directorCam.lz = camLookCurrent.z;

      const aspectNow = viewWidth / Math.max(1, viewHeight);
      const aspectZNow = Math.min(1.56, Math.max(1.0, 1.34 / Math.max(0.42, aspectNow)));
      const exitRad = 22.8 * aspectZNow;
      const vBias = viewWidth < 768 ? 1.1 : 1.25;
      const exitX = Math.sin(DEFAULT_AZIMUTH) * Math.sin(DEFAULT_POLAR) * exitRad;
      const exitY = vBias + Math.cos(DEFAULT_POLAR) * exitRad;
      const exitZ = Math.cos(DEFAULT_AZIMUTH) * Math.sin(DEFAULT_POLAR) * exitRad;

      directorTl = gsap.timeline({
        onComplete: () => {
          directorTl = null;
          directorActive = false;
          targetAzimuth = DEFAULT_AZIMUTH;
          currentAzimuth = DEFAULT_AZIMUTH;
          targetPolar = DEFAULT_POLAR;
          currentPolar = DEFAULT_POLAR;
          controlRef.current.wheelZoom = 1.0;
          currentZoom = 1.0;
          panTarget.set(0, 0, 0);
          panCurrent.set(0, 0, 0);
          setDoorsState(false);
        },
      });

      // Beat 1: Symmetric pull-back straight out through the open doorway
      directorTl.to(directorCam, {
        x: stairCenterX,
        y: 2.45,
        z: 8.1,
        lx: 0,
        ly: 1.32,
        lz: 0.4,
        duration: 0.52,
        ease: 'power2.inOut',
      });

      // Beat 2: Sweep smoothly up into the full 360° Orbital Observatory Deck space view
      directorTl.to(directorCam, {
        x: exitX,
        y: exitY,
        z: exitZ,
        lx: 0,
        ly: vBias,
        lz: 0,
        duration: 0.85,
        ease: 'power3.out',
      });
    };

    let isDraggingOrbit = false;
    let dragMode: 'orbit' | 'pan' = 'orbit';
    let pointerDownPos = { x: 0, y: 0 };
    let lastDragX = 0;
    let lastDragY = 0;
    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPinchDist = 0;
    const mouseParallax = { x: 0, y: 0 };
    let hoverDirty = false;
    let pointerOverCanvas = false;
    let lastHoveringDragon = false;
    let lastCursor = 'grab';
    let isPageHidden = typeof document !== 'undefined' && document.hidden;
    let isDisposed = false;
    let canvasRect = renderer.domElement.getBoundingClientRect();

    const setCanvasCursor = (cursor: string) => {
      if (lastCursor !== cursor) {
        lastCursor = cursor;
        renderer.domElement.style.cursor = cursor;
      }
    };

    const setDragonHover = (next: boolean) => {
      if (lastHoveringDragon !== next) {
        lastHoveringDragon = next;
        setHoveringDragon(next);
      }
    };

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (controlRef.current.drawerOpen || controlRef.current.chatOpen) return;
      if (e.code === 'Escape' && controlRef.current.insideHouse) {
        studioSound.playSelect();
        setInsideState(false);
        return;
      }
      keys[e.code] = true;
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          e.code
        )
      ) {
        controlRef.current.walkGoal = null;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const updatePointerNDC = (clientX: number, clientY: number, refreshRect = false) => {
      if (refreshRect || canvasRect.width === 0 || canvasRect.height === 0) {
        canvasRect = renderer.domElement.getBoundingClientRect();
      }
      const rw = Math.max(1, canvasRect.width);
      const rh = Math.max(1, canvasRect.height);
      pointerNDC.x = ((clientX - canvasRect.left) / rw) * 2 - 1;
      pointerNDC.y = -(((clientY - canvasRect.top) / rh) * 2 - 1);
      mouseParallax.x = pointerNDC.x;
      mouseParallax.y = -pointerNDC.y;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.target !== renderer.domElement) return;
      cancelDirector();
      updatePointerNDC(e.clientX, e.clientY, true);
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        isDraggingOrbit = false;
        return;
      }

      isDraggingOrbit = true;
      dragMode = e.button === 2 || e.shiftKey ? 'pan' : 'orbit';
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      azimuthVel = 0;
      polarVel = 0;
      hoverDirty = false;
      setCanvasCursor('grabbing');
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointerNDC(e.clientX, e.clientY, false);

      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // Two-finger pinch-to-zoom on touchscreens & trackpads
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist > 4 && dist > 4) {
          const ratio = lastPinchDist / dist;
          controlRef.current.wheelZoom = Math.max(
            0.34,
            Math.min(2.65, controlRef.current.wheelZoom * ratio)
          );
        }
        lastPinchDist = dist;
        return;
      }

      if (isDraggingOrbit) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;

        if (controlRef.current.insideHouse) {
          // Silky interior look-around drag inside the glass conservatory
          targetInteriorYaw -= dx * 0.0055;
          targetInteriorPitch = Math.max(0.06, Math.min(0.62, targetInteriorPitch + dy * 0.0042));
          return;
        }

        if (dragMode === 'pan') {
          const panScale = 0.012 * currentZoom;
          const rightX = Math.cos(currentAzimuth);
          const rightZ = -Math.sin(currentAzimuth);
          panTarget.x = Math.max(-5.5, Math.min(5.5, panTarget.x - dx * panScale * rightX));
          panTarget.z = Math.max(-5.5, Math.min(5.5, panTarget.z - dx * panScale * rightZ));
          panTarget.y = Math.max(-1.6, Math.min(3.4, panTarget.y + dy * panScale));
        } else {
          // Flexible 360-degree horizontal orbit + smooth vertical tilt with momentum
          const dAz = -dx * 0.0058;
          const dPol = -dy * 0.0046;
          targetAzimuth += dAz;
          targetPolar = Math.max(0.32, Math.min(1.42, targetPolar + dPol));
          azimuthVel = dAz * 26;
          polarVel = dPol * 22;
        }
        return;
      }

      if (e.target !== renderer.domElement) {
        pointerOverCanvas = false;
        hoverDirty = false;
        setCanvasCursor('default');
        setDragonHover(false);
        controlRef.current.hoveredKagId = null;
        return;
      }

      pointerOverCanvas = true;
      hoverDirty = true;
    };

    const handleWheel = (e: WheelEvent) => {
      if (e.target !== renderer.domElement) return;
      e.preventDefault();
      cancelDirector();
      const delta = Math.max(-120, Math.min(120, e.deltaY));
      const factor = Math.exp(delta * 0.00155);

      if (controlRef.current.insideHouse) {
        const nextDist = targetInteriorDist * factor;
        if (nextDist > 5.05) {
          // Scrolling far back out smoothly triggers Director Exit to space orbit!
          studioSound.playSelect();
          setInsideState(false);
          return;
        }
        targetInteriorDist = Math.max(1.9, Math.min(5.05, nextDist));
        return;
      }

      // Smooth exponential zoom feels uniform whether zoomed close-up or wide-out
      controlRef.current.wheelZoom = Math.max(
        0.34,
        Math.min(2.65, controlRef.current.wheelZoom * factor)
      );
    };

    const handleDoubleClick = (e: MouseEvent) => {
      if (e.target !== renderer.domElement) return;
      updatePointerNDC(e.clientX, e.clientY, true);
      raycaster.setFromCamera(pointerNDC, camera);
      if (raycaster.intersectObject(dragonHitbox, false).length > 0) {
        triggerPhoenixRebirth();
        return;
      }
      cancelDirector();
      // Smoothly reset camera framing on double-click
      targetAzimuth = DEFAULT_AZIMUTH;
      targetPolar = DEFAULT_POLAR;
      controlRef.current.wheelZoom = controlRef.current.worldOverview ? 1.55 : 1.0;
      panTarget.set(0, 0, 0);
      azimuthVel = 0;
      polarVel = 0;
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (e.target === renderer.domElement) {
        e.preventDefault();
      }
    };

    const handlePointerCancel = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
      isDraggingOrbit = false;
      hoverDirty = false;
      setCanvasCursor('grab');
    };

    const handlePointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
      if (!isDraggingOrbit) return;
      isDraggingOrbit = false;
      setCanvasCursor('grab');

      const movedDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (movedDist > 8 || e.target !== renderer.domElement || dragMode === 'pan') return;

      // Clear residual drag velocity on crisp clicks
      azimuthVel = 0;
      polarVel = 0;

      updatePointerNDC(e.clientX, e.clientY, true);
      raycaster.setFromCamera(pointerNDC, camera);

      // 0. Check Desk Boom Lamp Click -> Cycle 3-State Studio Lighting!
      if (raycaster.intersectObject(lampHitbox, false).length > 0) {
        studioSound.playSelect();
        callbacksRef.current.onToggleLighting?.();
        return;
      }

      // 1. Check Pet Dragon Click!
      const dragonHits = raycaster.intersectObject(dragonHitbox, false);
      if (dragonHits.length > 0) {
        triggerDragonPet();
        return;
      }

      // 1B. Check Outer 3D KAG Graph Node Click!
      const kagNodeHits = raycaster.intersectObjects(kagInteractiveMeshes, false);
      if (kagNodeHits.length > 0) {
        const hitId = kagNodeHits[0].object.userData.kagNodeId as string;
        const nMeta = kagNodeById.get(hitId);
        if (nMeta) {
          studioSound.playSelect();
          dragonSpinRef.current = Math.PI * 2;
          callbacksRef.current.onKagNodeClick?.(nMeta);
        }
        return;
      }

      // 1C. Click Sliding Glass Doors -> Open, Enter Studio, or Exit to Orbit!
      if (raycaster.intersectObject(doorHitbox, false).length > 0) {
        studioSound.playSelect();
        if (controlRef.current.insideHouse) {
          setInsideState(false);
        } else if (!controlRef.current.doorsOpen) {
          setDoorsState(true);
          if (controlRef.current.wheelZoom > 0.96) {
            controlRef.current.wheelZoom = 0.88;
          }
        } else {
          // Doors are already open -> clicking doorway dollies smoothly inside!
          setInsideState(true);
        }
        return;
      }

      // 1D. Click Anywhere on the Closed Glass House -> Smoothly Open the Doors!
      if (!controlRef.current.doorsOpen && raycaster.intersectObject(houseHitbox, false).length > 0) {
        setDoorsState(true);
        studioSound.playSelect();
        if (controlRef.current.wheelZoom > 0.96) {
          controlRef.current.wheelZoom = 0.88;
        }
        return;
      }

      // 2. Check Station Click (also opens doors automatically)
      const stationHits = raycaster.intersectObjects(interactiveStationMeshes, false);
      if (stationHits.length > 0) {
        const stId = stationHits[0].object.userData.stationId as StationId;
        const meta = stationById.get(stId);
        if (meta) {
          setDoorsState(true);
          studioSound.playSelect();
          controlRef.current.walkGoal = {
            x: meta.standPos[0],
            z: meta.standPos[2],
            faceAngle: meta.faceAngle,
            stationId: stId,
          };
          dragonSpinRef.current = Math.PI * 2;
          callbacksRef.current.onStationClick(stId);
        }
        return;
      }

      // 3. Floor Click-to-Walk
      const floorHits = raycaster.intersectObject(floorMesh, false);
      if (floorHits.length > 0) {
        const pt = floorHits[0].point;
        const clampedX = Math.max(-4.7, Math.min(4.7, pt.x));
        const clampedZ = Math.max(-3.6, Math.min(3.7, pt.z));
        controlRef.current.walkGoal = { x: clampedX, z: clampedZ };
        reticle.position.set(clampedX, 0.02, clampedZ);
        reticleMat.opacity = 0.95;
      }
    };

    const syncViewportSize = () => {
      const nextW = Math.max(1, container.clientWidth || window.innerWidth);
      const nextH = Math.max(1, container.clientHeight || window.innerHeight - 60);
      viewWidth = nextW;
      viewHeight = nextH;
      camera.fov = computeFov(viewWidth, viewHeight);
      camera.aspect = viewWidth / viewHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(viewWidth, viewHeight);
      canvasRect = renderer.domElement.getBoundingClientRect();
    };

    const resizeObserver = new ResizeObserver(() => {
      syncViewportSize();
    });
    resizeObserver.observe(container);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false });
    renderer.domElement.addEventListener('dblclick', handleDoubleClick);
    renderer.domElement.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('resize', syncViewportSize);

    const resolveCollisions = (nx: number, nz: number): [number, number] => {
      let x = Math.max(-4.8, Math.min(4.8, nx));
      let z = Math.max(-3.65, Math.min(3.8, nz));
      const r = 0.28;

      for (const box of OBSTACLES) {
        if (x + r > box.minX && x - r < box.maxX && z + r > box.minZ && z - r < box.maxZ) {
          const penLeft = x + r - box.minX;
          const penRight = box.maxX - (x - r);
          const penTop = z + r - box.minZ;
          const penBottom = box.maxZ - (z - r);
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) x = box.minX - r;
          else if (minPen === penRight) x = box.maxX + r;
          else if (minPen === penTop) z = box.minZ - r;
          else z = box.maxZ + r;
        }
      }
      return [x, z];
    };

    const clock = new THREE.Clock();
    let walkCycle = 0;
    let frameId = 0;
    let trailTick = 0;
    let lastNearStation: StationId | null = 'desk';
    let lastReportedStatus: 'WORKING AT AI DESK' | 'WALKING' | 'INSPECTING STATION' =
      'WORKING AT AI DESK';

    const camLookCurrent = new THREE.Vector3(0, 1.25, -1.9);
    const camLookTarget = new THREE.Vector3();
    const camPosTarget = new THREE.Vector3();
    const projVec = new THREE.Vector3();
    const dragonTargetPos = new THREE.Vector3();

    // Smooth Lighting Palette Targets (Bright Observatory Studio <-> Warm Evening Lamp in Venom-Black Space)
    const bgDay = new THREE.Color(0x020203);
    const bgEve = new THREE.Color(0x010102);
    const winDay = new THREE.Color(0xd4ecfa);
    const winEve = new THREE.Color(0xf29952);
    const sunColDay = new THREE.Color(0xfff4df);
    const sunColEve = new THREE.Color(0xff9e54);
    const hemiSkyDay = new THREE.Color(0xfffcf5);
    const hemiSkyEve = new THREE.Color(0xffdec2);
    const hemiGndDay = new THREE.Color(0xd8cbb8);
    const hemiGndEve = new THREE.Color(0x26211c);
    const softFillDay = new THREE.Color(0xeef6ff);
    const softFillDusk = new THREE.Color(0x6e8eff);
    const floorColDay = new THREE.Color(0xffffff);
    const floorColEve = new THREE.Color(0xb88b62);
    const wallColDay = new THREE.Color(0xf4efe5);
    const wallColEve = new THREE.Color(0x685443);
    let eveBlend = controlRef.current.lightingMode === 'evening' || controlRef.current.lightingMode === 'dusk' ? 1 : 0;
    let duskBlend = controlRef.current.lightingMode === 'dusk' ? 1 : 0;
    let lightingDirty = true;
    let prevWorldOverview = controlRef.current.worldOverview;
    let doorOpenBlend = 0;
    let skylightOpenBlend = 0.42;

    // Reusable scratch vectors, sets, pools & DOM style diff caches (zero per-frame heap churn!)
    const tmpScaleVec = new THREE.Vector3();
    const activeKagSet = new Set<string>();
    let lastHighlightedRef: string[] | null = null;
    let lastHoveredKagId: string | null = null;

    interface LabelCandidate {
      n: WorldKagNodeMeta;
      isMatched: boolean;
      isHovered: boolean;
      camDist: number;
      z: number;
      sx: number;
      sy: number;
    }
    const labelCandidates: LabelCandidate[] = majorKagNodes.map((n) => ({
      n,
      isMatched: false,
      isHovered: false,
      camDist: 0,
      z: 0,
      sx: 0,
      sy: 0,
    }));
    const placedRects: { x1: number; x2: number; y1: number; y2: number }[] = majorKagNodes.map(
      () => ({ x1: 0, x2: 0, y1: 0, y2: 0 })
    );

    const pinStyleCache = new Map<
      StationId,
      { opacity: string; pe: string; sx: number; sy: number }
    >();
    const kagStyleCache = new Map<
      string,
      { opacity: string; vis: string; pe: string; hi: boolean; sx: number; sy: number }
    >();
    const dragonBubbleCache = { opacity: '__init__', pe: '', sx: -9999, sy: -9999 };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        isPageHidden = true;
        if (frameId) {
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
      } else {
        isPageHidden = false;
        clock.getDelta();
        if (!frameId && !isDisposed) {
          frameId = requestAnimationFrame(animate);
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const animate = () => {
      frameId = 0;
      if (isPageHidden || isDisposed) return;
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smoothly transition 3-state studio lighting mode (Venom Void | Studio Dusk | Focus)
      const mode = controlRef.current.lightingMode;
      const targetEve = mode === 'evening' || mode === 'dusk' ? 1 : 0;
      const targetDusk = mode === 'dusk' ? 1 : 0;
      scene.backgroundRotation.y = elapsed * 0.006;

      if (
        lightingDirty ||
        Math.abs(targetEve - eveBlend) > 0.001 ||
        Math.abs(targetDusk - duskBlend) > 0.001
      ) {
        eveBlend += (targetEve - eveBlend) * Math.min(1, dt * 4.2);
        duskBlend += (targetDusk - duskBlend) * Math.min(1, dt * 4.2);
        if (Math.abs(targetEve - eveBlend) <= 0.001) eveBlend = targetEve;
        if (Math.abs(targetDusk - duskBlend) <= 0.001) duskBlend = targetDusk;
        lightingDirty = false;

        (scene.fog as THREE.FogExp2).color.copy(bgDay).lerp(bgEve, eveBlend);
        scene.backgroundIntensity = 1.0 - eveBlend * 0.24 + duskBlend * 0.14;
        scene.environmentIntensity = 0.52 * (1 - eveBlend) + 0.16 * eveBlend + duskBlend * 0.14;
        floorMat.color.copy(floorColDay).lerp(floorColEve, eveBlend);
        matIvoryWall.color.copy(wallColDay).lerp(wallColEve, eveBlend);
        windowGlassMat.color.copy(winDay).lerp(winEve, eveBlend);
        windowSunbeamMat.color.copy(sunColDay).lerp(sunColEve, eveBlend);
        windowSunbeamMat.opacity = 0.52 * (1 - eveBlend) + 0.2 * eveBlend;
        sunLight.color.copy(sunColDay).lerp(sunColEve, eveBlend);
        sunLight.intensity = 1.95 * (1 - eveBlend) + 0.28 * eveBlend;
        hemi.color.copy(hemiSkyDay).lerp(hemiSkyEve, eveBlend);
        hemi.groundColor.copy(hemiGndDay).lerp(hemiGndEve, eveBlend);
        hemi.intensity = 1.12 * (1 - eveBlend) + 0.24 * eveBlend + duskBlend * 0.14;
        softFill.color.copy(softFillDay).lerp(softFillDusk, duskBlend);
        softFill.intensity = 0.55 * (1 - eveBlend) + 0.14 * eveBlend + duskBlend * 0.56;

        deskWarmLamp.intensity = 1.6 * (1 - eveBlend) + 6.4 * eveBlend;
        deskWarmLamp.distance = 4.5 + eveBlend * 5.2;
        flLight.intensity = 1.4 * (1 - eveBlend) + 5.2 * eveBlend;
        matLampShade.emissiveIntensity = 0.12 + eveBlend * 1.1;
        dragonLanternLight.intensity = 0.2 + eveBlend * 1.9;
        eveningRackLight.intensity = eveBlend * 2.4;
        eveningKioskLight.intensity = eveBlend * 3.4;
      }

      // Trigger GSAP Director Enter/Exit Shot whenever insideHouse toggles
      if (controlRef.current.insideHouse !== prevInsideProp) {
        prevInsideProp = controlRef.current.insideHouse;
        if (controlRef.current.insideHouse) {
          runDirectorEnter();
        } else if (controlRef.current.worldOverview || controlRef.current.drawerOpen) {
          cancelDirector();
          panTarget.set(0, 0, 0);
        } else {
          runDirectorExit();
        }
      }

      // Sync worldOverview toggles into wheelZoom ONCE so user wheel/pinch/dblclick always works!
      if (controlRef.current.worldOverview !== prevWorldOverview) {
        prevWorldOverview = controlRef.current.worldOverview;
        cancelDirector();
        controlRef.current.wheelZoom = controlRef.current.worldOverview ? 1.55 : 1.0;
        if (controlRef.current.worldOverview) {
          panTarget.set(0, 0, 0);
        }
      }

      // Cancel director choreography cleanly if a drawer opens mid-dolly
      if (directorActive && controlRef.current.drawerOpen) {
        cancelDirector();
      }

      // Real-Time Architectural Animations: Click-to-Open Sliding Glass Doors,
      // Retractable Skylight, Central Cyan Hologram, Vertical KAG Beam & Truss Telemetry
      const hasActiveKag =
        controlRef.current.highlightedKagIds.length > 0 ||
        Boolean(controlRef.current.hoveredKagId);
      const targetDoorOpen =
        controlRef.current.doorsOpen || controlRef.current.insideHouse || controlRef.current.drawerOpen
          ? 1.0
          : 0.0;
      const doorDamp = 1 - Math.exp(-4.6 * dt);
      doorOpenBlend += (targetDoorOpen - doorOpenBlend) * doorDamp;
      slidingDoorLeft.position.x = doorClosedLeftX - doorOpenBlend * 1.05;
      slidingDoorRight.position.x = doorClosedRightX + doorOpenBlend * 1.05;
      deckStepGlowLight.intensity = 0.95 + doorOpenBlend * 1.45;

      const targetSkylightOpen =
        hasActiveKag || controlRef.current.drawerOpen ? 1.0 : 0.42;
      skylightOpenBlend += (targetSkylightOpen - skylightOpenBlend) * Math.min(1, dt * 2.4);
      const skySlideDist = skylightOpenBlend * 0.95;
      const skyOffsetZ = Math.cos(roofPitchAngle) * skySlideDist;
      const skyOffsetY = -Math.sin(roofPitchAngle) * skySlideDist;
      skylightNorth.position.set(
        0,
        (roofEaveY + roofPeakY) / 2 + 0.04 + skyOffsetY,
        -(roofSlopeRun / 2) - skyOffsetZ
      );
      skylightSouth.position.set(
        0,
        (roofEaveY + roofPeakY) / 2 + 0.04 + skyOffsetY,
        roofSlopeRun / 2 + skyOffsetZ
      );

      // Central Holographic Architecture Table Pulse & Spin
      const isSystemsFocused =
        controlRef.current.drawerOpen && controlRef.current.activeStation === 'systems';
      centerHoloGroup.rotation.y = elapsed * (isSystemsFocused ? 0.65 : 0.24);
      centerHoloGroup.position.y = 0.56 + Math.sin(elapsed * 2.1) * 0.032;
      const holoScale = isSystemsFocused ? 1.14 : 1.0;
      centerHoloGroup.scale.lerp(projVec.set(holoScale, holoScale, holoScale), 0.1);
      centerHoloRing.rotation.z = -elapsed * 0.55;
      centerHoloLight.intensity = (isSystemsFocused ? 3.2 : 2.1) + Math.sin(elapsed * 3.2) * 0.28;

      // Vertical Cyan Skylight-to-KAG-Core Data Beam
      const beamPulse = 0.85 + Math.sin(elapsed * 3.4) * 0.15;
      kagBeamOuterMat.opacity = (hasActiveKag ? 0.26 : 0.13) * beamPulse;
      kagBeamCoreMat.opacity = (hasActiveKag ? 0.72 : 0.42) * beamPulse;
      kagBeamGroup.rotation.y = elapsed * 0.4;

      // Under-Deck Cyan Truss Status Micro-Nodes
      for (const tn of trussCyanNodes) {
        const s = 0.88 + Math.sin(elapsed * 2.2 + tn.phase) * 0.18;
        tn.mesh.scale.set(s, 1, s);
      }

      holoScanner.rotation.y = elapsed * 0.85;
      holoScanner.rotation.x = Math.sin(elapsed * 0.6) * 0.35;
      beaconDish.rotation.y = -elapsed * 1.1;
      beaconDish.position.y = 1.32 + Math.sin(elapsed * 2.5) * 0.06;

      // Drift ambient sunlit motes gently upward
      const mArr = moteGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < MOTE_COUNT; i++) {
        mArr[i * 3 + 1] += dt * 0.12;
        mArr[i * 3] += Math.sin(elapsed * 0.6 + i) * dt * 0.05;
        if (mArr[i * 3 + 1] > 3.3) mArr[i * 3 + 1] = 0.35;
      }
      moteGeo.attributes.position.needsUpdate = true;

      if (reticleMat.opacity > 0.01) {
        reticleMat.opacity = Math.max(0, reticleMat.opacity - dt * 0.9);
        const s = 1 + (1 - reticleMat.opacity) * 0.65;
        reticle.scale.setScalar(s);
      }

      let inputX = controlRef.current.mobileMoveVec.x;
      let inputZ = controlRef.current.mobileMoveVec.z;
      if (keys['KeyW'] || keys['ArrowUp']) inputZ -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) inputZ += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;

      if (Math.hypot(inputX, inputZ) > 0.05) {
        controlRef.current.walkGoal = null;
      }

      let moveX = 0;
      let moveZ = 0;
      let isMoving = false;
      const walkSpeed = 3.25;

      if (Math.hypot(inputX, inputZ) > 0.05) {
        const len = Math.hypot(inputX, inputZ);
        const nx = inputX / len;
        const nz = inputZ / len;
        const activeYaw = controlRef.current.insideHouse ? currentInteriorYaw : currentAzimuth;
        const cosA = Math.cos(activeYaw);
        const sinA = Math.sin(activeYaw);
        moveX = (nx * cosA + nz * sinA) * walkSpeed * dt;
        moveZ = (-nx * sinA + nz * cosA) * walkSpeed * dt;
        isMoving = true;
      } else if (controlRef.current.walkGoal) {
        const goal = controlRef.current.walkGoal;
        const dx = goal.x - character.position.x;
        const dz = goal.z - character.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.08) {
          const step = Math.min(dist, walkSpeed * 1.15 * dt);
          moveX = (dx / dist) * step;
          moveZ = (dz / dist) * step;
          isMoving = true;
        } else {
          character.position.x = goal.x;
          character.position.z = goal.z;
          if (goal.faceAngle !== undefined) {
            character.rotation.y = lerpAngle(character.rotation.y, goal.faceAngle, 0.22);
            if (
              Math.abs(lerpAngle(character.rotation.y, goal.faceAngle, 1) - character.rotation.y) <
              0.08
            ) {
              const arrivedId = goal.stationId;
              controlRef.current.walkGoal = null;
              if (arrivedId) {
                callbacksRef.current.onArriveStation(arrivedId);
              }
            }
          } else {
            controlRef.current.walkGoal = null;
          }
        }
      }

      if (isMoving) {
        const [cx, cz] = resolveCollisions(
          character.position.x + moveX,
          character.position.z + moveZ
        );
        const actualDx = cx - character.position.x;
        const actualDz = cz - character.position.z;
        character.position.x = cx;
        character.position.z = cz;

        if (Math.hypot(actualDx, actualDz) > 0.002) {
          const targetYaw = Math.atan2(actualDx, actualDz);
          character.rotation.y = lerpAngle(character.rotation.y, targetYaw, 0.2);
        } else if (controlRef.current.walkGoal) {
          controlRef.current.walkGoal = null;
        }
      }

      let nearestStation: StationId | null = null;
      let minStationDist = 1.38;
      for (const st of LAB_STATIONS) {
        const dSt = Math.hypot(
          character.position.x - st.standPos[0],
          character.position.z - st.standPos[2]
        );
        if (dSt < minStationDist) {
          minStationDist = dSt;
          nearestStation = st.id;
        }
      }

      if (nearestStation !== lastNearStation) {
        lastNearStation = nearestStation;
        callbacksRef.current.onNearStationChange(nearestStation);
      }

      for (let i = 0; i < beaconRings.length; i++) {
        const { id, ring } = beaconRings[i];
        const active = id === nearestStation;
        const s = active ? 1.12 + Math.sin(elapsed * 4.5) * 0.08 : 1.0;
        ring.scale.setScalar(s);
      }

      const isAtDeskWorking = !isMoving && nearestStation === 'desk';

      const currentStatus: 'WORKING AT AI DESK' | 'WALKING' | 'INSPECTING STATION' = isMoving
        ? 'WALKING'
        : isAtDeskWorking
        ? 'WORKING AT AI DESK'
        : 'INSPECTING STATION';

      if (currentStatus !== lastReportedStatus) {
        lastReportedStatus = currentStatus;
        callbacksRef.current.onCharacterStatusChange?.(currentStatus);
      }

      if (isMoving) {
        walkCycle += dt * 11.2;
        const swing = Math.sin(walkCycle) * 0.58;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.shoulder.rotation.x = -swing * 0.72;
        rightArm.shoulder.rotation.x = swing * 0.72;
        leftArm.shoulder.rotation.z = 0.05;
        rightArm.shoulder.rotation.z = -0.05;
        leftArm.elbow.rotation.x = -0.28;
        rightArm.elbow.rotation.x = -0.28;
        bodyRoot.position.y = Math.abs(Math.cos(walkCycle)) * 0.042;
        bodyRoot.rotation.y = Math.sin(walkCycle) * 0.04;
        headPivot.rotation.y = lerpAngle(headPivot.rotation.y, 0, 0.15);
        headPivot.rotation.x = 0;
      } else if (isAtDeskWorking) {
        character.rotation.y = lerpAngle(character.rotation.y, Math.PI, 0.12);
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        bodyRoot.position.y = Math.sin(elapsed * 2.2) * 0.01;
        bodyRoot.rotation.y = 0;

        leftArm.shoulder.rotation.x += (-0.66 - leftArm.shoulder.rotation.x) * 0.16;
        rightArm.shoulder.rotation.x += (-0.66 - rightArm.shoulder.rotation.x) * 0.16;
        leftArm.shoulder.rotation.z = -0.06;
        rightArm.shoulder.rotation.z = 0.06;
        leftArm.elbow.rotation.x = -0.84 + Math.sin(elapsed * 14.5) * 0.085;
        rightArm.elbow.rotation.x = -0.84 + Math.cos(elapsed * 14.5) * 0.085;

        headPivot.rotation.y = Math.sin(elapsed * 0.85) * 0.18;
        headPivot.rotation.x = -0.05;
      } else {
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        leftArm.shoulder.rotation.x *= 0.85;
        rightArm.shoulder.rotation.x *= 0.85;
        leftArm.shoulder.rotation.z = 0.05;
        rightArm.shoulder.rotation.z = -0.05;
        leftArm.elbow.rotation.x += (-0.14 - leftArm.elbow.rotation.x) * 0.14;
        rightArm.elbow.rotation.x += (-0.14 - rightArm.elbow.rotation.x) * 0.14;
        bodyRoot.position.y = Math.sin(elapsed * 2.0) * 0.014;
        bodyRoot.rotation.y = 0;
        headPivot.rotation.y = Math.sin(elapsed * 0.7) * 0.12;
        headPivot.rotation.x = 0;

        if (nearestStation) {
          const st = stationById.get(nearestStation)!;
          character.rotation.y = lerpAngle(character.rotation.y, st.faceAngle, 0.1);
        }
      }

      // =======================================================================
      // SMART AUTONOMOUS PHOENIX: SOAR & SPIN -> DESCEND -> NAP -> ASH REBIRTH
      // =======================================================================
      phoenixStateTimer += dt;
      const targetPhaseLabel: 'soaring' | 'napping' | 'rebirth' =
        phoenixState === 'ash_rebirth'
          ? 'rebirth'
          : phoenixState === 'nap'
          ? 'napping'
          : 'soaring';
      if (phoenixLastReported.v !== targetPhaseLabel) {
        phoenixLastReported.v = targetPhaseLabel;
        setPhoenixPhaseLabel(targetPhaseLabel);
      }

      if (phoenixState === 'ash_rebirth') {
        phoenixAshPhase += dt;
        const pArr = ashGeo.attributes.position.array as Float32Array;
        const t = phoenixAshPhase;

        if (t < 0.58) {
          // Beat 1: Blazing Golden-White Flare before dissolving
          const k = t / 0.58;
          phoenixBodyMesh.visible = true;
          const s = 1.0 + k * 0.22;
          phoenixBodyMesh.scale.set(s, s, s);
          dragonRoot.position.y = phoenixAnchor.y + k * 0.35;
          dragonBodyRoll.rotation.y += dt * 10.5;
          leftWing.rotation.z = 0.65;
          rightWing.rotation.z = -0.65;
          leftWingOuter.rotation.z = 0.25;
          rightWingOuter.rotation.z = -0.25;
          dragonLanternLight.intensity = 1.4 + k * 4.8;
          for (let m = 0; m < phoenixEmissiveMats.length; m++) {
            phoenixEmissiveMats[m].emissiveIntensity = phoenixBaseEmissive[m] + k * 2.4;
          }
          ashMat.opacity = k * 0.6;
          rebirthBeamMat.opacity = k * 0.24;
          ashPile.visible = false;
          for (let i = 0; i < ASH_COUNT; i++) {
            const ang = ashSeeds[i * 4] + t * 5.0;
            const rad = ashSeeds[i * 4 + 1] * 0.32 * k;
            pArr[i * 3] = phoenixAnchor.x + Math.cos(ang) * rad;
            pArr[i * 3 + 1] = dragonRoot.position.y + (Math.random() - 0.5) * 0.12;
            pArr[i * 3 + 2] = phoenixAnchor.z + Math.sin(ang) * rad;
          }
        } else if (t < 1.85) {
          // Beat 2: Burst & fall gently into a glowing charcoal ash mound!
          if (!phoenixAshPlayedSound) {
            phoenixAshPlayedSound = true;
            studioSound.playPhoenixAsh();
          }
          const k = Math.min(1, (t - 0.58) / 1.27);
          const easeOut = 1 - Math.pow(1 - k, 3);
          const bodyShrink = Math.max(0.01, 1 - Math.min(1, k * 1.65));
          phoenixBodyMesh.visible = k < 0.58;
          phoenixBodyMesh.scale.setScalar(bodyShrink);
          dragonBodyRoll.rotation.y += dt * 7.0 * (1 - k);
          ashPile.visible = true;
          ashPile.scale.setScalar(0.3 + easeOut * 0.85);
          ashCoalsMat.opacity = 0.88 - k * 0.25;
          rebirthBeamMat.opacity = Math.max(0, 0.24 * (1 - k * 2.0));
          dragonLanternLight.intensity = 5.6 * (1 - k * 0.85);
          ashMat.opacity = 0.96;

          const peakY = phoenixAnchor.y + 0.45;
          for (let i = 0; i < ASH_COUNT; i++) {
            const ang = ashSeeds[i * 4] + k * 2.8 * ashSeeds[i * 4 + 3];
            const rad = ashSeeds[i * 4 + 1] * Math.sin(Math.min(Math.PI, k * 2.6)) * 0.95;
            const yFall = peakY * (1 - easeOut * easeOut) + phoenixGroundY + 0.06 + (1 - k) * ashSeeds[i * 4 + 2] * 0.35;
            pArr[i * 3] = phoenixAnchor.x + Math.cos(ang) * rad;
            pArr[i * 3 + 1] = Math.max(phoenixGroundY + 0.04, yFall);
            pArr[i * 3 + 2] = phoenixAnchor.z + Math.sin(ang) * rad;
          }
        } else if (t < 2.55) {
          // Beat 3: Quiet smoldering ash pile pulsing warm orange embers
          phoenixBodyMesh.visible = false;
          ashPile.visible = true;
          ashPile.scale.setScalar(1.05);
          const emberPulse = 0.55 + Math.sin(elapsed * 9.0) * 0.3;
          ashCoalsMat.opacity = emberPulse;
          dragonRoot.position.set(phoenixAnchor.x, phoenixGroundY + 0.14, phoenixAnchor.z);
          dragonLanternLight.intensity = 0.38 + emberPulse * 0.45;
          rebirthBeamMat.opacity = 0;
          ashMat.opacity = 0.65;
          for (let i = 0; i < ASH_COUNT; i++) {
            const drift = ((t - 1.85) * 0.6 + (i % 7) * 0.14) % 1.0;
            const ang = ashSeeds[i * 4] + t * 0.8;
            const rad = 0.06 + ashSeeds[i * 4 + 1] * 0.28;
            pArr[i * 3] = phoenixAnchor.x + Math.cos(ang) * rad;
            pArr[i * 3 + 1] = phoenixGroundY + 0.06 + drift * 0.9;
            pArr[i * 3 + 2] = phoenixAnchor.z + Math.sin(ang) * rad;
          }
        } else if (t < 4.15) {
          // Beat 4: Glorious Golden Rebirth swirling upward from the ash!
          if (!phoenixRebirthPlayedSound) {
            phoenixRebirthPlayedSound = true;
            studioSound.playPhoenixRebirth();
          }
          const k = Math.min(1, (t - 2.55) / 1.6);
          const c1 = 1.70158;
          const c3 = c1 + 1;
          const easeOutBack = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
          phoenixBodyMesh.visible = true;
          const emergeScale = Math.max(0.08, Math.min(1.12, easeOutBack));
          phoenixBodyMesh.scale.setScalar(emergeScale);
          dragonRoot.position.set(
            phoenixAnchor.x,
            phoenixGroundY + 0.15 + Math.pow(k, 0.72) * 1.95,
            phoenixAnchor.z
          );
          dragonBodyRoll.rotation.y = (1 - k) * Math.PI * 2;
          dragonBodyRoll.rotation.z *= 0.85;
          leftWing.rotation.z = -0.35 + Math.sin(k * Math.PI * 3.0) * 0.55;
          rightWing.rotation.z = 0.35 - Math.sin(k * Math.PI * 3.0) * 0.55;
          leftWingOuter.rotation.z = Math.sin(k * Math.PI * 3.0 - 0.5) * 0.3;
          rightWingOuter.rotation.z = -Math.sin(k * Math.PI * 3.0 - 0.5) * 0.3;
          phoenixLegs.rotation.x = 0.7;
          phoenixNeck.rotation.x = -0.18 * (1 - k);
          ashPile.visible = k < 0.78;
          ashPile.scale.setScalar(Math.max(0.01, (1 - k * 1.2) * 1.05));
          rebirthBeamMat.opacity = Math.sin(k * Math.PI) * 0.2;
          dragonLanternLight.intensity = 1.1 + Math.sin(k * Math.PI) * 4.2;
          for (let m = 0; m < phoenixEmissiveMats.length; m++) {
            phoenixEmissiveMats[m].emissiveIntensity =
              phoenixBaseEmissive[m] + Math.sin(k * Math.PI) * 1.85;
          }
          ashMat.opacity = Math.sin(k * Math.PI) * 0.92;
          for (let i = 0; i < ASH_COUNT; i++) {
            const spiralAng = ashSeeds[i * 4] + k * 9.0;
            const spiralRad = ashSeeds[i * 4 + 1] * (1 - k) * 0.9 + 0.14;
            const spiralY = phoenixGroundY + 0.08 + k * 2.25 + ashSeeds[i * 4 + 2] * 0.3 * (1 - k);
            pArr[i * 3] = phoenixAnchor.x + Math.cos(spiralAng) * spiralRad;
            pArr[i * 3 + 1] = spiralY;
            pArr[i * 3 + 2] = phoenixAnchor.z + Math.sin(spiralAng) * spiralRad;
          }
        } else {
          // Return gracefully to room soaring!
          phoenixState = 'soar';
          phoenixStateTimer = 0;
          phoenixBodyMesh.visible = true;
          phoenixBodyMesh.scale.setScalar(1.0);
          dragonBodyRoll.rotation.y = 0;
          dragonBodyRoll.rotation.x = 0;
          syncFlightPhaseToPhoenix();
          ashPile.visible = false;
          ashParticles.visible = false;
          rebirthBeamMat.opacity = 0;
          ashMat.opacity = 0;
          for (let m = 0; m < phoenixEmissiveMats.length; m++) {
            phoenixEmissiveMats[m].emissiveIntensity = phoenixBaseEmissive[m];
          }
        }
        ashGeo.attributes.position.needsUpdate = true;
      } else if (phoenixState === 'soar') {
        phoenixFlightPhase += dt * 0.54;
        evalFigure8(phoenixFlightPhase, dragonTargetPos);

        phoenixPrevPos.copy(dragonRoot.position);
        dragonRoot.position.lerp(dragonTargetPos, Math.min(1, dt * 3.0));
        phoenixVel.subVectors(dragonRoot.position, phoenixPrevPos).divideScalar(Math.max(dt, 0.001));
        steerNoseAlongVelocity(phoenixVel.x, phoenixVel.y, phoenixVel.z, dt, 6.5, 0.65);

        // Graceful soaring wingbeats with outer feather lag!
        const flap = Math.sin(elapsed * 7.8) * 0.48 + 0.1;
        const outerLag = Math.sin(elapsed * 7.8 - 0.72) * 0.32;
        leftWing.rotation.y = 0;
        rightWing.rotation.y = 0;
        leftWing.rotation.z = flap;
        rightWing.rotation.z = -flap;
        leftWingOuter.rotation.z = outerLag;
        rightWingOuter.rotation.z = -outerLag;
        phoenixLegs.rotation.x += (1.1 - phoenixLegs.rotation.x) * Math.min(1, dt * 6.0);
        phoenixNeck.rotation.x += (0.14 - phoenixNeck.rotation.x) * Math.min(1, dt * 5.0);
        dHeadGroup.rotation.set(0, 0, Math.sin(elapsed * 2.0) * 0.05);
        tailPivot.rotation.x = Math.sin(elapsed * 4.5) * 0.12 - 0.08;
        tailPivot.rotation.y = Math.sin(elapsed * 3.6) * 0.16;
        for (let p = 0; p < tailPlumes.length; p++) {
          tailPlumes[p].rotation.x = Math.sin(elapsed * 5.2 - p * 0.55) * 0.1;
          tailPlumes[p].rotation.y = Math.cos(elapsed * 3.8 - p * 0.45) * 0.08;
        }
        const isBlink = Math.sin(elapsed * 1.9) > 0.96;
        const eyeY = isBlink ? 0.14 : 1.05;
        for (let i = 0; i < dragonEyes.length; i++) dragonEyes[i].scale.y = eyeY;

        phoenixBodyMesh.scale.setScalar(1.0);
        dragonLanternLight.intensity = 0.95 + Math.sin(elapsed * 4.0) * 0.14;

        // Happy spin flourish on click/hover reaction
        if (dragonSpinRef.current > 0.02) {
          const spinStep = Math.min(dragonSpinRef.current, dt * 9.5);
          dragonSpinRef.current -= spinStep;
          dragonBodyRoll.rotation.y = Math.PI * 2 - dragonSpinRef.current;
        } else {
          dragonBodyRoll.rotation.y *= 0.85;
        }

        if (phoenixStateTimer > 9.5) {
          const perch = PERCHES[phoenixPerchIdx % PERCHES.length];
          phoenixState = 'descend';
          phoenixStateTimer = 0;
          dragonSpinRef.current = 0;

          // Build a smooth Cubic Bezier approach path keeping the bird nose-first the entire way!
          phoenixDescendP0.copy(dragonRoot.position);
          const dist = phoenixDescendP0.distanceTo(perch.pos);
          phoenixDescendDuration = Math.max(2.0, Math.min(3.4, 1.45 + dist * 0.42));

          // Start tangent along current flight heading so transition has zero kink
          const fwd = new THREE.Vector3(
            Math.sin(dragonRoot.rotation.y),
            -0.05,
            Math.cos(dragonRoot.rotation.y)
          ).normalize();
          phoenixDescendC1.copy(phoenixDescendP0).addScaledVector(fwd, Math.max(0.85, dist * 0.42));
          phoenixDescendC1.y = Math.max(perch.pos.y + 0.85, phoenixDescendC1.y);

          // Approach gate in front of & above perch (clamped inside room so it never clips back wall!)
          let appX = perch.pos.x - Math.sin(perch.yaw) * 1.15;
          let appZ = perch.pos.z - Math.cos(perch.yaw) * 1.15;
          if (appZ < -2.15) {
            // For desk perch near back wall, curve cleanly in from the open room side (+X/+Z)
            appX = perch.pos.x + 1.05;
            appZ = perch.pos.z + 1.05;
          }
          phoenixDescendC2.set(
            Math.max(-3.0, Math.min(3.0, appX)),
            perch.pos.y + 0.72,
            Math.max(-2.15, Math.min(2.6, appZ))
          );
        }
      } else if (phoenixState === 'descend') {
        const perch = PERCHES[phoenixPerchIdx % PERCHES.length];
        const rawT = Math.min(1, phoenixStateTimer / phoenixDescendDuration);
        // Smooth deceleration into landing flare
        const u = 1 - Math.pow(1 - rawT, 1.55);
        const inv = 1 - u;

        // Evaluate Cubic Bezier B(u) and analytic velocity B'(u)
        const bx =
          inv * inv * inv * phoenixDescendP0.x +
          3 * inv * inv * u * phoenixDescendC1.x +
          3 * inv * u * u * phoenixDescendC2.x +
          u * u * u * perch.pos.x;
        const by =
          inv * inv * inv * phoenixDescendP0.y +
          3 * inv * inv * u * phoenixDescendC1.y +
          3 * inv * u * u * phoenixDescendC2.y +
          u * u * u * perch.pos.y;
        const bz =
          inv * inv * inv * phoenixDescendP0.z +
          3 * inv * inv * u * phoenixDescendC1.z +
          3 * inv * u * u * phoenixDescendC2.z +
          u * u * u * perch.pos.z;

        dragonRoot.position.set(bx, by, bz);

        const tx =
          3 * inv * inv * (phoenixDescendC1.x - phoenixDescendP0.x) +
          6 * inv * u * (phoenixDescendC2.x - phoenixDescendC1.x) +
          3 * u * u * (perch.pos.x - phoenixDescendC2.x);
        const ty =
          3 * inv * inv * (phoenixDescendC1.y - phoenixDescendP0.y) +
          6 * inv * u * (phoenixDescendC2.y - phoenixDescendC1.y) +
          3 * u * u * (perch.pos.y - phoenixDescendC2.y);
        const tz =
          3 * inv * inv * (phoenixDescendC1.z - phoenixDescendP0.z) +
          6 * inv * u * (phoenixDescendC2.z - phoenixDescendC1.z) +
          3 * u * u * (perch.pos.z - phoenixDescendC2.z);

        const flare = Math.max(0, (rawT - 0.72) / 0.28); // Final 28%: aerodynamic air-braking flare!
        if (flare < 0.75) {
          steerNoseAlongVelocity(tx, ty, tz, dt, 7.5, 0.55);
        } else {
          // Level out wings & gently flare nose up right at touchdown
          dragonBodyRoll.rotation.z *= 0.85;
          dragonBodyRoll.rotation.x += (-0.18 - dragonBodyRoll.rotation.x) * Math.min(1, dt * 6.0);
        }
        dragonBodyRoll.rotation.y *= 0.88;

        // Braking wing flutters intensify slightly during flare, talons extend for perch
        const wingFreq = 6.4 + flare * 3.6;
        const flap = Math.sin(elapsed * wingFreq) * (0.34 + flare * 0.14) + 0.18 + flare * 0.12;
        leftWing.rotation.y = flare * -0.18;
        rightWing.rotation.y = flare * 0.18;
        leftWing.rotation.z = flap;
        rightWing.rotation.z = -flap;
        leftWingOuter.rotation.z = flap * 0.4;
        rightWingOuter.rotation.z = -flap * 0.4;
        const targetLegs = flare > 0.2 ? 0.0 : 0.75;
        phoenixLegs.rotation.x += (targetLegs - phoenixLegs.rotation.x) * Math.min(1, dt * 6.0);
        phoenixNeck.rotation.x += (-0.08 - phoenixNeck.rotation.x) * Math.min(1, dt * 4.5);
        tailPivot.rotation.x = -0.35 - flare * 0.15;

        if (rawT >= 1) {
          dragonRoot.position.copy(perch.pos);
          dragonBodyRoll.rotation.x = 0;
          dragonBodyRoll.rotation.z = 0;
          phoenixState = 'nap';
          phoenixStateTimer = 0;
        }
      } else if (phoenixState === 'nap') {
        const perch = PERCHES[phoenixPerchIdx % PERCHES.length];
        // Pivot gracefully on perched talons to resting yaw during first 0.5s of landing
        dragonRoot.rotation.y = lerpAngle(dragonRoot.rotation.y, perch.yaw, Math.min(1, dt * 5.2));
        dragonBodyRoll.rotation.x *= 0.85;

        // Sweet Cozy Nap: Tuck wings neatly, curl neck, close sleepy eyes, soft breathing!
        const breathe = 1.0 + Math.sin(elapsed * 1.9) * 0.035;
        phoenixBodyMesh.scale.set(breathe, 1.0 + Math.sin(elapsed * 1.9) * 0.025, breathe);
        const foldDamp = Math.min(1, dt * 4.0);
        leftWing.rotation.z += (0.28 - leftWing.rotation.z) * foldDamp;
        rightWing.rotation.z += (-0.28 - rightWing.rotation.z) * foldDamp;
        leftWing.rotation.y += (-1.18 - leftWing.rotation.y) * foldDamp;
        rightWing.rotation.y += (1.18 - rightWing.rotation.y) * foldDamp;
        leftWingOuter.rotation.z += (0.42 - leftWingOuter.rotation.z) * foldDamp;
        rightWingOuter.rotation.z += (-0.42 - rightWingOuter.rotation.z) * foldDamp;
        phoenixLegs.rotation.x += (0.0 - phoenixLegs.rotation.x) * foldDamp;
        phoenixNeck.rotation.x += (0.42 - phoenixNeck.rotation.x) * foldDamp;
        dHeadGroup.rotation.y += (0.58 - dHeadGroup.rotation.y) * foldDamp;
        dHeadGroup.rotation.z += (0.26 - dHeadGroup.rotation.z) * foldDamp;
        tailPivot.rotation.x += (-0.52 - tailPivot.rotation.x) * foldDamp;
        tailPivot.rotation.y = Math.sin(elapsed * 1.2) * 0.05;
        dragonBodyRoll.rotation.z *= 0.85;
        dragonBodyRoll.rotation.y *= 0.85;
        for (let i = 0; i < dragonEyes.length; i++) dragonEyes[i].scale.y = 0.14;
        dragonLanternLight.intensity = 0.42 + Math.sin(elapsed * 1.9) * 0.1;

        // Wake up early if tapped, OR after 7.5s sweet nap -> launch forward into takeoff!
        if (dragonSpinRef.current > 0.02 || phoenixStateTimer > 7.5) {
          phoenixState = 'takeoff';
          phoenixStateTimer = 0;
          phoenixPerchIdx = (phoenixPerchIdx + 1) % PERCHES.length;
          phoenixTakeoffOrigin.copy(dragonRoot.position);
          // Launch forward along current facing direction & slightly inward toward room center
          const toRoomX = -dragonRoot.position.x * 0.25;
          const toRoomZ = -dragonRoot.position.z * 0.25;
          phoenixTakeoffDir
            .set(
              Math.sin(dragonRoot.rotation.y) + toRoomX * 0.35,
              0.68,
              Math.cos(dragonRoot.rotation.y) + toRoomZ * 0.35
            )
            .normalize();
        }
      } else if (phoenixState === 'takeoff') {
        // Natural forward & upward climb from perch before blending into figure-8 soar!
        const tk = Math.min(1, phoenixStateTimer / 1.15);
        const speedEase = tk * tk * 2.4;
        phoenixPrevPos.copy(dragonRoot.position);
        dragonRoot.position
          .copy(phoenixTakeoffOrigin)
          .addScaledVector(phoenixTakeoffDir, speedEase);
        dragonRoot.position.y = Math.min(
          2.35,
          phoenixTakeoffOrigin.y + (2.05 - phoenixTakeoffOrigin.y) * Math.pow(tk, 0.78) + Math.sin(tk * Math.PI) * 0.22
        );
        phoenixVel.subVectors(dragonRoot.position, phoenixPrevPos).divideScalar(Math.max(dt, 0.001));
        steerNoseAlongVelocity(phoenixVel.x, phoenixVel.y, phoenixVel.z, dt, 6.0, 0.55);

        const flap = Math.sin(elapsed * 11.2) * 0.58 + 0.16;
        const outerLag = Math.sin(elapsed * 11.2 - 0.65) * 0.36;
        leftWing.rotation.y += (0 - leftWing.rotation.y) * Math.min(1, dt * 8.0);
        rightWing.rotation.y += (0 - rightWing.rotation.y) * Math.min(1, dt * 8.0);
        leftWing.rotation.z = flap;
        rightWing.rotation.z = -flap;
        leftWingOuter.rotation.z = outerLag;
        rightWingOuter.rotation.z = -outerLag;
        phoenixLegs.rotation.x += (1.1 - phoenixLegs.rotation.x) * Math.min(1, dt * 5.0);
        phoenixNeck.rotation.x += (0.08 - phoenixNeck.rotation.x) * Math.min(1, dt * 5.0);
        dHeadGroup.rotation.y *= 0.85;
        dHeadGroup.rotation.z *= 0.85;
        tailPivot.rotation.x += (-0.1 - tailPivot.rotation.x) * Math.min(1, dt * 5.0);
        for (let i = 0; i < dragonEyes.length; i++) dragonEyes[i].scale.y = 1.05;
        phoenixBodyMesh.scale.setScalar(1.0);
        dragonLanternLight.intensity = 0.95;

        if (tk >= 1) {
          syncFlightPhaseToPhoenix();
          phoenixState = 'soar';
          phoenixStateTimer = 0;
        }
      }

      // Shift golden ember trail (pauses cleanly while Phoenix rests as ash!)
      trailTick++;
      if (trailTick % 2 === 0 && phoenixBodyMesh.visible && phoenixState !== 'nap') {
        const tArr = trailGeo.attributes.position.array as Float32Array;
        for (let i = TRAIL_COUNT - 1; i > 0; i--) {
          tArr[i * 3] = tArr[(i - 1) * 3];
          tArr[i * 3 + 1] = tArr[(i - 1) * 3 + 1];
          tArr[i * 3 + 2] = tArr[(i - 1) * 3 + 2];
        }
        tArr[0] = dragonRoot.position.x;
        tArr[1] = dragonRoot.position.y - 0.06;
        tArr[2] = dragonRoot.position.z;
        trailGeo.attributes.position.needsUpdate = true;
      }

      // =======================================================================
      // ANIMATE 3D PLANETARY KAG CONSTELLATION & LIVE HIGHLIGHT PULSES
      // =======================================================================
      // Refresh hover raycast at most once per animation frame (only when mouse moved!)
      if (hoverDirty && pointerOverCanvas && !isDraggingOrbit && !controlRef.current.drawerOpen) {
        hoverDirty = false;
        raycaster.setFromCamera(pointerNDC, camera);
        const isOverDragon = raycaster.intersectObject(dragonHitbox, false).length > 0;
        setDragonHover(isOverDragon);

        const kagHits = !isOverDragon
          ? raycaster.intersectObjects(kagInteractiveMeshes, false)
          : [];
        controlRef.current.hoveredKagId =
          kagHits.length > 0 ? (kagHits[0].object.userData.kagNodeId as string) : null;

        if (isOverDragon || kagHits.length > 0) {
          setCanvasCursor('pointer');
        } else {
          const targets = controlRef.current.doorsOpen
            ? interactiveTargetsOpen
            : interactiveTargetsClosed;
          setCanvasCursor(
            raycaster.intersectObjects(targets, false).length > 0 ? 'pointer' : 'grab'
          );
        }
      } else if (controlRef.current.drawerOpen && (lastHoveringDragon || controlRef.current.hoveredKagId)) {
        setDragonHover(false);
        controlRef.current.hoveredKagId = null;
      }

      if (
        lastHighlightedRef !== controlRef.current.highlightedKagIds ||
        lastHoveredKagId !== controlRef.current.hoveredKagId
      ) {
        lastHighlightedRef = controlRef.current.highlightedKagIds;
        lastHoveredKagId = controlRef.current.hoveredKagId;
        activeKagSet.clear();
        for (let i = 0; i < lastHighlightedRef.length; i++) {
          activeKagSet.add(lastHighlightedRef[i]);
        }
        if (lastHoveredKagId) {
          activeKagSet.add(lastHoveredKagId);
        }
      }

      starField.rotation.y = elapsed * 0.007;
      distantSpaceRings[0].rotation.z = 0.08 + elapsed * 0.012;
      distantSpaceRings[1].rotation.z = -0.12 - elapsed * 0.009;

      for (const kn of kagAnimatedNodes) {
        const isHighlighted = activeKagSet.has(kn.meta.id);
        kn.group.position.y = kn.baseY + Math.sin(elapsed * 1.45 + kn.phase) * 0.12;
        if (kn.ringMesh) {
          kn.ringMesh.rotation.z += dt * (isHighlighted ? 1.1 : 0.24);
        }
        if (kn.moonPivot) {
          kn.moonPivot.rotation.y = elapsed * 0.9 + kn.phase;
        }

        const targetScale = isHighlighted
          ? 1.32 + Math.sin(elapsed * 5.0) * 0.06
          : 1.0;
        kn.group.scale.lerp(
          tmpScaleVec.set(targetScale, targetScale, targetScale),
          0.14
        );
        kn.haloMat.opacity = isHighlighted ? 0.62 : kn.meta.major ? 0.32 : 0.22;
      }

      for (const ke of kagEdgeItems) {
        const edgeActive =
          activeKagSet.has(ke.fromId) || activeKagSet.has(ke.toId);
        ke.mat.opacity = edgeActive ? 0.88 : 0.3;
      }

      // Animate Outward Data Flow Packets (Center Hologram -> Vertical Core -> Multi-Orbit Constellations)
      for (let i = 0; i < BEAM_PACKET_COUNT; i++) {
        const baseT = (elapsed * 0.22 + i / BEAM_PACKET_COUNT) % 1;
        for (let s = 0; s < PACKET_TRAIL_STEPS; s++) {
          const t = Math.max(0, baseT - s * 0.032);
          const angle = t * Math.PI * 3.0 + i * 0.65;
          const rSpiral = 0.045 * (1 - t * 0.45);
          const vIdx = (i * PACKET_TRAIL_STEPS + s) * 3;
          flowPositions[vIdx] = STUDIO_CX + Math.cos(angle) * rSpiral;
          flowPositions[vIdx + 1] = 0.92 + t * 5.78;
          flowPositions[vIdx + 2] = STUDIO_CZ + Math.sin(angle) * rSpiral;
        }
      }
      for (let i = 0; i < outwardStreams.length; i++) {
        const st = outwardStreams[i];
        const baseT = (elapsed * st.speed + st.phaseOffset) % 1;
        for (let s = 0; s < PACKET_TRAIL_STEPS; s++) {
          const t = Math.max(0, baseT - s * 0.028);
          st.curve.getPoint(t, evalCurvePt);
          const vIdx = ((BEAM_PACKET_COUNT + i) * PACKET_TRAIL_STEPS + s) * 3;
          flowPositions[vIdx] = evalCurvePt.x;
          flowPositions[vIdx + 1] = evalCurvePt.y;
          flowPositions[vIdx + 2] = evalCurvePt.z;
        }
      }
      dataFlowGeo.attributes.position.needsUpdate = true;

      // Animate 2 Slow Expanding Concentric World Data Ripple Rings
      for (let rIdx = 0; rIdx < worldRipples.length; rIdx++) {
        const rp = worldRipples[rIdx];
        const prog = (elapsed * 0.095 + rp.offset) % 1;
        const easeR = 1.6 + Math.pow(prog, 0.85) * 15.2;
        rp.mesh.scale.setScalar(easeR);
        // Smooth fade in near center, slow gentle fade out at outer space boundary
        const fade = Math.sin(prog * Math.PI) * (1 - prog * 0.35);
        rp.mat.opacity = Math.max(0, fade * 0.24);
      }

      // =======================================================================
      // FLEXIBLE SPHERICAL-DAMPED CAMERA (360° ORBIT + TILT + EXPONENTIAL ZOOM)
      // =======================================================================
      const aspect = viewWidth / Math.max(1, viewHeight);
      const aspectZoom = Math.min(1.56, Math.max(1.0, 1.34 / Math.max(0.42, aspect)));
      const targetZoom = controlRef.current.wheelZoom;

      // Apply smooth angular inertia when user releases drag
      if (!isDraggingOrbit) {
        if (Math.abs(azimuthVel) > 0.0005 || Math.abs(polarVel) > 0.0005) {
          targetAzimuth += azimuthVel * dt;
          targetPolar = Math.max(0.32, Math.min(1.42, targetPolar + polarVel * dt));
          const inertiaDecay = Math.exp(-6.2 * dt);
          azimuthVel *= inertiaDecay;
          polarVel *= inertiaDecay;
        }
      }

      // Frame-rate independent exponential damping on spherical coordinates
      const orbitDamp = 1 - Math.exp(-8.5 * dt);
      const zoomDamp = 1 - Math.exp(-7.2 * dt);
      const lookDamp = 1 - Math.exp(-8.0 * dt);

      currentAzimuth += (targetAzimuth - currentAzimuth) * orbitDamp;
      currentPolar += (targetPolar - currentPolar) * orbitDamp;
      currentZoom += (targetZoom - currentZoom) * zoomDamp;
      panCurrent.lerp(panTarget, lookDamp);

      if (directorActive) {
        camera.position.set(directorCam.x, directorCam.y, directorCam.z);
        camLookCurrent.set(directorCam.lx, directorCam.ly, directorCam.lz);
      } else if (controlRef.current.drawerOpen) {
        const st =
          LAB_STATIONS.find((s) => s.id === controlRef.current.activeStation) || LAB_STATIONS[0];
        camPosTarget.set(
          st.standPos[0] + st.focusCamOffset[0] * 0.75 * aspectZoom,
          st.focusCamOffset[1] * Math.pow(aspectZoom, 0.45),
          st.standPos[2] + st.focusCamOffset[2] * aspectZoom
        );
        camLookTarget.set(
          (st.standPos[0] + st.objectPos[0]) * 0.5,
          1.15,
          (st.standPos[2] + st.objectPos[2]) * 0.5
        );
        camera.position.lerp(camPosTarget, lookDamp);
        camLookCurrent.lerp(camLookTarget, lookDamp);
      } else if (controlRef.current.insideHouse) {
        // Smart Interior Walkthrough Camera — smoothly follows inside the glass conservatory
        currentInteriorYaw += (targetInteriorYaw - currentInteriorYaw) * orbitDamp;
        currentInteriorPitch += (targetInteriorPitch - currentInteriorPitch) * orbitDamp;
        currentInteriorDist += (targetInteriorDist - currentInteriorDist) * zoomDamp;

        const targetX = character.position.x;
        const targetZ = character.position.z;
        const rawCamX = targetX + Math.sin(currentInteriorYaw) * currentInteriorDist;
        const rawCamZ = targetZ + Math.cos(currentInteriorYaw) * currentInteriorDist;
        const rawCamY = 1.48 + Math.sin(currentInteriorPitch) * currentInteriorDist * 0.9;

        // Keep camera comfortably inside the glass walls & below roof rafters
        camPosTarget.set(
          Math.max(-4.65, Math.min(4.65, rawCamX)),
          Math.max(1.42, Math.min(3.05, rawCamY)),
          Math.max(-3.6, Math.min(3.85, rawCamZ))
        );
        camLookTarget.set(targetX * 0.75, 1.18, targetZ * 0.75 - 0.35);
        camera.position.lerp(camPosTarget, lookDamp);
        camLookCurrent.lerp(camLookTarget, lookDamp);
      } else {
        const baseRadius = 22.8 * aspectZoom * currentZoom;
        const verticalBias = viewWidth < 768 ? 1.1 : 1.25;
        camLookTarget.set(panCurrent.x, verticalBias + panCurrent.y, panCurrent.z);
        camLookCurrent.lerp(camLookTarget, lookDamp);

        const sinP = Math.sin(currentPolar);
        const cosP = Math.cos(currentPolar);
        const subtleParallax = Math.min(1, currentZoom) * 0.16;

        camera.position.set(
          camLookCurrent.x + Math.sin(currentAzimuth) * sinP * baseRadius + mouseParallax.x * subtleParallax,
          camLookCurrent.y + cosP * baseRadius - mouseParallax.y * subtleParallax * 0.6,
          camLookCurrent.z + Math.cos(currentAzimuth) * sinP * baseRadius
        );
      }

      camera.lookAt(camLookCurrent);

      renderer.render(scene, camera);

      // =======================================================================
      // CONTAINER-LOCKED 3D SPATIAL HOTSPOT PINS, KAG LABELS & DRAGON TAG
      // (Diff-cached style writes + pooled arrays: ~0 DOM mutations when idle!)
      // =======================================================================
      const widthHalf = viewWidth * 0.5;
      const heightHalf = viewHeight * 0.5;
      const isOverviewCamera = targetZoom >= 0.92;

      for (let i = 0; i < LAB_STATIONS.length; i++) {
        const st = LAB_STATIONS[i];
        const btn = hotspotElsRef.current[st.id];
        if (!btn) continue;

        let cached = pinStyleCache.get(st.id);
        if (!cached) {
          cached = { opacity: '', pe: '', sx: -9999, sy: -9999 };
          pinStyleCache.set(st.id, cached);
        }

        if (controlRef.current.drawerOpen || isOverviewCamera) {
          if (cached.opacity !== '0') {
            cached.opacity = '0';
            btn.style.opacity = '0';
          }
          if (cached.pe !== 'none') {
            cached.pe = 'none';
            btn.style.pointerEvents = 'none';
          }
          continue;
        }

        projVec.set(st.hotspotPos[0], st.hotspotPos[1], st.hotspotPos[2]);
        projVec.project(camera);

        if (projVec.z > 1) {
          if (cached.opacity !== '0') {
            cached.opacity = '0';
            btn.style.opacity = '0';
          }
          if (cached.pe !== 'none') {
            cached.pe = 'none';
            btn.style.pointerEvents = 'none';
          }
        } else {
          const sx = projVec.x * widthHalf + widthHalf;
          const sy = -(projVec.y * heightHalf) + heightHalf;
          const coveredByBottomDock = sy > viewHeight - 78;
          const coveredByTopPills = sy < 62 && (sx < 260 || sx > viewWidth - 340);
          const outOfBounds = sx < 20 || sx > viewWidth - 20 || sy < 20 || sy > viewHeight - 20;

          const hidden = coveredByBottomDock || coveredByTopPills || outOfBounds;
          const nextOp = hidden ? '0' : '1';
          const nextPe = hidden ? 'none' : 'auto';
          if (cached.opacity !== nextOp) {
            cached.opacity = nextOp;
            btn.style.opacity = nextOp;
          }
          if (cached.pe !== nextPe) {
            cached.pe = nextPe;
            btn.style.pointerEvents = nextPe;
          }
          if (!hidden && (Math.abs(sx - cached.sx) > 0.25 || Math.abs(sy - cached.sy) > 0.25)) {
            cached.sx = sx;
            cached.sy = sy;
            btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
          }
        }
      }

      // Project Outer 3D KAG Node Pills (Collision-checked & clutter-free!)
      const showOverviewLabels = isOverviewCamera && !controlRef.current.drawerOpen;
      if (!showOverviewLabels && activeKagSet.size === 0) {
        for (let i = 0; i < majorKagNodes.length; i++) {
          const id = majorKagNodes[i].id;
          const el = kagLabelElsRef.current[id];
          if (!el) continue;
          let cached = kagStyleCache.get(id);
          if (!cached) {
            cached = { opacity: '', vis: '', pe: '', hi: false, sx: -9999, sy: -9999 };
            kagStyleCache.set(id, cached);
          }
          if (cached.opacity !== '0') {
            cached.opacity = '0';
            el.style.opacity = '0';
          }
          if (cached.vis !== 'hidden') {
            cached.vis = 'hidden';
            el.style.visibility = 'hidden';
          }
          if (cached.pe !== 'none') {
            cached.pe = 'none';
            el.style.pointerEvents = 'none';
          }
        }
      } else {
        for (let i = 0; i < labelCandidates.length; i++) {
          const c = labelCandidates[i];
          const n = c.n;
          c.isMatched = activeKagSet.has(n.id);
          c.isHovered = controlRef.current.hoveredKagId === n.id;
          projVec.set(n.pos[0], n.pos[1] + 0.62, n.pos[2]);
          c.camDist = camera.position.distanceTo(projVec);
          projVec.project(camera);
          c.z = projVec.z;
          c.sx = projVec.x * widthHalf + widthHalf;
          c.sy = -(projVec.y * heightHalf) + heightHalf;
        }

        labelCandidates.sort((a, b) => {
          if (a.isHovered !== b.isHovered) return a.isHovered ? -1 : 1;
          if (a.isMatched !== b.isMatched) return a.isMatched ? -1 : 1;
          return a.camDist - b.camDist;
        });

        let placedCount = 0;
        const bwHalf = 81;
        const bhHalf = 15;

        for (let i = 0; i < labelCandidates.length; i++) {
          const c = labelCandidates[i];
          const id = c.n.id;
          const el = kagLabelElsRef.current[id];
          if (!el) continue;

          let cached = kagStyleCache.get(id);
          if (!cached) {
            cached = { opacity: '', vis: '', pe: '', hi: false, sx: -9999, sy: -9999 };
            kagStyleCache.set(id, cached);
          }

          const shouldShow =
            !controlRef.current.drawerOpen &&
            (c.isHovered || c.isMatched || showOverviewLabels);

          const inChatZone =
            controlRef.current.chatOpen &&
            c.sx > viewWidth - 440 &&
            c.sy > viewHeight - 650;

          const inHeroZone =
            controlRef.current.heroVisible &&
            !controlRef.current.drawerOpen &&
            !controlRef.current.chatOpen &&
            c.sx < (viewWidth <= 820 ? viewWidth : 475) &&
            c.sy < (viewWidth <= 820 ? 310 : 350);

          if (
            !shouldShow ||
            inChatZone ||
            inHeroZone ||
            c.z > 1 ||
            c.sx < 108 ||
            c.sx > viewWidth - 108 ||
            c.sy < 68 ||
            c.sy > viewHeight - 86
          ) {
            if (cached.opacity !== '0') {
              cached.opacity = '0';
              el.style.opacity = '0';
            }
            if (cached.vis !== 'hidden') {
              cached.vis = 'hidden';
              el.style.visibility = 'hidden';
            }
            if (cached.pe !== 'none') {
              cached.pe = 'none';
              el.style.pointerEvents = 'none';
            }
            continue;
          }

          const rx1 = c.sx - bwHalf;
          const rx2 = c.sx + bwHalf;
          const ry1 = c.sy - bhHalf;
          const ry2 = c.sy + bhHalf;
          let collides = false;
          for (let rIdx = 0; rIdx < placedCount; rIdx++) {
            const r = placedRects[rIdx];
            if (!(rx2 < r.x1 || rx1 > r.x2 || ry2 < r.y1 || ry1 > r.y2)) {
              collides = true;
              break;
            }
          }

          if (collides && !c.isHovered) {
            if (cached.opacity !== '0') {
              cached.opacity = '0';
              el.style.opacity = '0';
            }
            if (cached.vis !== 'hidden') {
              cached.vis = 'hidden';
              el.style.visibility = 'hidden';
            }
            if (cached.pe !== 'none') {
              cached.pe = 'none';
              el.style.pointerEvents = 'none';
            }
          } else {
            const slot = placedRects[placedCount++];
            slot.x1 = rx1;
            slot.x2 = rx2;
            slot.y1 = ry1;
            slot.y2 = ry2;

            if (cached.opacity !== '1') {
              cached.opacity = '1';
              el.style.opacity = '1';
            }
            if (cached.vis !== 'visible') {
              cached.vis = 'visible';
              el.style.visibility = 'visible';
            }
            if (cached.pe !== 'auto') {
              cached.pe = 'auto';
              el.style.pointerEvents = 'auto';
            }
            const nextHi = c.isMatched || c.isHovered;
            if (cached.hi !== nextHi) {
              cached.hi = nextHi;
              el.classList.toggle('highlighted', nextHi);
            }
            if (Math.abs(c.sx - cached.sx) > 0.25 || Math.abs(c.sy - cached.sy) > 0.25) {
              cached.sx = c.sx;
              cached.sy = c.sy;
              el.style.transform = `translate3d(${c.sx.toFixed(1)}px, ${c.sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
            }
          }
        }
      }

      const dBubble = dragonBubbleRef.current;
      if (dBubble) {
        if (controlRef.current.drawerOpen || controlRef.current.chatOpen) {
          if (dragonBubbleCache.opacity !== '0') {
            dragonBubbleCache.opacity = '0';
            dBubble.style.opacity = '0';
          }
          if (dragonBubbleCache.pe !== 'none') {
            dragonBubbleCache.pe = 'none';
            dBubble.style.pointerEvents = 'none';
          }
        } else {
          projVec.set(
            dragonRoot.position.x,
            dragonRoot.position.y + 0.34,
            dragonRoot.position.z
          );
          projVec.project(camera);
          if (projVec.z > 1) {
            if (dragonBubbleCache.opacity !== '0') {
              dragonBubbleCache.opacity = '0';
              dBubble.style.opacity = '0';
            }
            if (dragonBubbleCache.pe !== 'none') {
              dragonBubbleCache.pe = 'none';
              dBubble.style.pointerEvents = 'none';
            }
          } else {
            const rawDx = projVec.x * widthHalf + widthHalf;
            const rawDy = -(projVec.y * heightHalf) + heightHalf;
            const clampedDx = Math.max(90, Math.min(viewWidth - 90, rawDx));
            const clampedDy = Math.max(54, Math.min(viewHeight - 110, rawDy));
            if (dragonBubbleCache.opacity !== '') {
              dragonBubbleCache.opacity = '';
              dBubble.style.opacity = '';
            }
            if (dragonBubbleCache.pe !== 'auto') {
              dragonBubbleCache.pe = 'auto';
              dBubble.style.pointerEvents = 'auto';
            }
            if (
              Math.abs(clampedDx - dragonBubbleCache.sx) > 0.25 ||
              Math.abs(clampedDy - dragonBubbleCache.sy) > 0.25
            ) {
              dragonBubbleCache.sx = clampedDx;
              dragonBubbleCache.sy = clampedDy;
              dBubble.style.transform = `translate3d(${clampedDx.toFixed(1)}px, ${clampedDy.toFixed(1)}px, 0) translate(-50%, -100%)`;
            }
          }
        }
      }
    };

    animate();

    return () => {
      if (phoenixTapTimerRef.current !== null) {
        window.clearTimeout(phoenixTapTimerRef.current);
      }
      isDisposed = true;
      directorTl?.kill();
      if (frameId) cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.domElement.removeEventListener('dblclick', handleDoubleClick);
      renderer.domElement.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('resize', syncViewportSize);
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
      envRenderTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="world-canvas-wrapper">
      <div ref={mountRef} className="world-canvas-layer" />

      {/* Robin-Payot-Style Projected 3D Spatial Pin Hotspots */}
      <div className="spatial-hotspots-layer" aria-label="3D Studio Spatial Pins">
        {LAB_STATIONS.map((st) => (
          <button
            key={st.id}
            ref={(el) => {
              hotspotElsRef.current[st.id] = el;
            }}
            type="button"
            className={`spatial-pin ${
              drawerOpen && activeStation === st.id ? 'focused' : ''
            }`}
            style={{ '--pin-accent': st.accentHex } as React.CSSProperties}
            onMouseEnter={() => studioSound.playHover()}
            onClick={() => {
              studioSound.playSelect();
              controlRef.current.walkGoal = {
                x: st.standPos[0],
                z: st.standPos[2],
                faceAngle: st.faceAngle,
                stationId: st.id,
              };
              dragonSpinRef.current = Math.PI * 2;
              onStationClick(st.id);
            }}
          >
            <span className="spatial-pin-pulse" />
            <span className="spatial-pin-core">{st.code}</span>
            <span className="spatial-pin-card">
              <span className="spatial-pin-title">{st.tabLabel}</span>
              <span className="spatial-pin-sub">{st.previewHint}</span>
            </span>
          </button>
        ))}

        {/* Projected 360° KAG Graph Node Pills (Hover, Active KAG Query, or Overview Mode) */}
        {WORLD_KAG_NODES.filter((n) => n.major && n.label).map((n) => (
          <button
            key={n.id}
            ref={(el) => {
              kagLabelElsRef.current[n.id] = el;
            }}
            type="button"
            className="kag-world-pill"
            onMouseEnter={() => {
              controlRef.current.hoveredKagId = n.id;
              studioSound.playHover();
            }}
            onMouseLeave={() => {
              if (controlRef.current.hoveredKagId === n.id) {
                controlRef.current.hoveredKagId = null;
              }
            }}
            onClick={() => {
              studioSound.playSelect();
              dragonSpinRef.current = Math.PI * 2;
              onKagNodeClick?.(n);
            }}
          >
            <span className="kag-world-dot" style={{ background: n.color }} />
            <span>{n.label}</span>
          </button>
        ))}

        {/* Subtle Projected Tap/Double-Tap Tag Over Companion Phoenix */}
        <button
          ref={dragonBubbleRef}
          type="button"
          className={`dragon-kag-tag ${hoveringDragon ? 'hovered' : ''}`}
          onClick={triggerDragonPet}
          onDoubleClick={(e) => {
            e.preventDefault();
            triggerPhoenixRebirth();
          }}
          aria-label="Tap Phoenix to ask KAG AI Assistant, or double-tap for ash and rebirth"
          title="Tap to chat · Double-tap Phoenix for ash & rebirth"
        >
          <span className="dragon-kag-dot" style={{ background: '#ff9d3b' }} />
          <span>
            {phoenixPhaseLabel === 'rebirth'
              ? 'Phoenix · Rebirthing...'
              : phoenixPhaseLabel === 'napping'
              ? 'Phoenix · Napping (Dbl-tap)'
              : 'Phoenix · Dbl-tap Rebirth'}
          </span>
        </button>
      </div>
    </div>
  );
};
