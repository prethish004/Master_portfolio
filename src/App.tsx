import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  DoorOpen,
  FileText,
  Gamepad2,
  LampDesk,
  LayoutList,
  LogOut,
  MessageSquare,
  Share2,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { initialPortfolioData, PortfolioData } from './data/portfolioData';
import {
  LAB_STATIONS,
  StationId,
  StudioLightingMode,
  WalkableLabWorld,
  WorldKagNodeMeta,
} from './components/WalkableLabWorld';
import { QuickLookModal } from './components/QuickLookModal';
import { DragonKagChat } from './components/DragonKagChat';
import { ExecutiveCVPage } from './components/ExecutiveCVPage';
import { HirePage } from './components/HirePage';
import { StaticPortfolioView } from './components/StaticPortfolioView';
import { SpecDataSheet } from './components/SpecDataSheet';
import { studioSound } from './utils/soundFx';
import { trackPortfolioEvent } from './utils/analytics';

type ViewMode = 'world' | 'static' | 'hire' | 'cv' | 'editor';

export const App: React.FC = () => {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [viewMode, setViewMode] = useState<ViewMode>(prefersReducedMotion ? 'static' : 'world');
  const [staticReason, setStaticReason] = useState<'user' | 'reduced-motion' | 'webgl-unavailable'>(
    prefersReducedMotion ? 'reduced-motion' : 'user'
  );
  const [data, setData] = useState<PortfolioData>(initialPortfolioData);
  const [soundOn, setSoundOn] = useState(false);
  const [lightingMode, setLightingMode] = useState<StudioLightingMode>('evening');

  const [targetStation, setTargetStation] = useState<StationId | null>(null);
  const [activeStation, setActiveStation] = useState<StationId>('desk');
  const [nearStation, setNearStation] = useState<StationId | null>('desk');
  const [modalOpen, setModalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [worldOverview, setWorldOverview] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [insideHouse, setInsideHouse] = useState(false);
  const [highlightedKagIds, setHighlightedKagIds] = useState<string[]>([]);
  const [externalPrompt, setExternalPrompt] = useState<{ seq: number; text: string } | null>(null);
  const [showWalkPad, setShowWalkPad] = useState(false);
  const [mobileMoveVec, setMobileMoveVec] = useState({ x: 0, z: 0 });
  const [preselectedGoal, setPreselectedGoal] = useState('');

  const switchViewMode = useCallback((next: ViewMode) => {
    if (next === 'editor' && !import.meta.env.DEV) return;
    setViewMode(next);
    trackPortfolioEvent('view_mode_change', { mode: next });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const openHirePage = useCallback(
    (goal?: string) => {
      if (goal) setPreselectedGoal(goal);
      setModalOpen(false);
      setChatOpen(false);
      switchViewMode('hire');
    },
    [switchViewMode]
  );

  useEffect(() => {
    if (modalOpen || chatOpen || worldOverview) {
      setHeroVisible(false);
    }
  }, [modalOpen, chatOpen, worldOverview]);

  const toggleSound = () => {
    const next = !soundOn;
    studioSound.enabled = next;
    setSoundOn(next);
    if (next) studioSound.playDragonChirp();
  };

  const toggleLighting = useCallback(() => {
    studioSound.playSelect();
    setLightingMode((prev) => {
      const next: StudioLightingMode =
        prev === 'evening' ? 'dusk' : prev === 'dusk' ? 'daylight' : 'evening';
      trackPortfolioEvent('lighting_toggle', { mode: next });
      return next;
    });
  }, []);

  const commandGoToStation = useCallback(
    (station: StationId, openSheet = true) => {
      studioSound.playSelect();
      if (station === 'commission') {
        openHirePage();
        return;
      }
      trackPortfolioEvent('station_open', { station });
      setActiveStation(station);
      setTargetStation(station);
      if (openSheet) {
        setChatOpen(false);
        setModalOpen(true);
      }
    },
    [openHirePage]
  );

  const handleArriveStation = useCallback((station: StationId) => {
    setActiveStation(station);
    setTargetStation(null);
  }, []);

  const handleStationClickIn3D = useCallback(
    (station: StationId) => {
      if (station === 'commission') {
        openHirePage();
        return;
      }
      trackPortfolioEvent('station_open', { station, source: '3d_scene' });
      setActiveStation(station);
      setChatOpen(false);
      setModalOpen(true);
    },
    [openHirePage]
  );

  const handleDragonClick = useCallback(() => {
    setModalOpen(false);
    setChatOpen((prev) => {
      const next = !prev;
      if (next) trackPortfolioEvent('byte_open');
      return next;
    });
  }, []);

  const handleKagNodeClick = useCallback(
    (node: WorldKagNodeMeta) => {
      setHighlightedKagIds([node.id]);
      if (node.station === 'commission') {
        openHirePage();
        return;
      }
      if (node.station) {
        setActiveStation(node.station);
        setTargetStation(node.station);
      }
      if (node.queryPrompt) {
        setModalOpen(false);
        setChatOpen(true);
        setExternalPrompt({ seq: Date.now(), text: node.queryPrompt });
      } else if (node.station) {
        setChatOpen(false);
        setModalOpen(true);
      }
    },
    [openHirePage]
  );

  const handleWebGLUnavailable = useCallback(() => {
    setStaticReason('webgl-unavailable');
    setViewMode('static');
  }, []);

  return (
    <div
      className={`lab-shell ${viewMode === 'world' ? 'world-locked' : ''} ${
        lightingMode !== 'daylight' ? 'evening-mode' : ''
      }`}
    >
      {/* =====================================================================
          MODE A: INTERACTIVE 3D STUDIO + 5-SECOND PLAIN-TEXT HERO + DOCK
          ===================================================================== */}
      {viewMode === 'world' && (
        <main className="world-fullscreen-stage">
          <WalkableLabWorld
            targetStation={targetStation}
            activeStation={activeStation}
            drawerOpen={modalOpen}
            chatOpen={chatOpen}
            heroVisible={heroVisible}
            worldOverview={worldOverview}
            highlightedKagIds={highlightedKagIds}
            lightingMode={lightingMode}
            doorsOpen={doorsOpen}
            insideHouse={insideHouse}
            mobileMoveVec={mobileMoveVec}
            onArriveStation={handleArriveStation}
            onNearStationChange={setNearStation}
            onStationClick={handleStationClickIn3D}
            onDragonClick={handleDragonClick}
            onKagNodeClick={handleKagNodeClick}
            onToggleLighting={toggleLighting}
            onDoorsOpenChange={setDoorsOpen}
            onInsideHouseChange={(inside) => {
              setInsideHouse(inside);
              if (inside) {
                setWorldOverview(false);
                setHeroVisible(false);
              }
            }}
            onWebGLUnavailable={handleWebGLUnavailable}
            onCharacterStatusChange={() => {}}
          />

          {/* Top-Left Minimal Identity Pill */}
          <div className="floating-top-left">
            <button
              type="button"
              className="minimal-brand-pill"
              onClick={() => {
                setModalOpen(false);
                setWorldOverview(false);
                setHighlightedKagIds([]);
                setHeroVisible((v) => !v);
                commandGoToStation('desk', false);
              }}
              title="Toggle intro summary or walk back to AI Workstation"
            >
              <span className="minimal-status-dot" />
              <span className="minimal-brand-name">{data.profile.name}</span>
              <span className="minimal-brand-role">· AI App Dev</span>
            </button>
          </div>

          {/* 5-Second Plain-Text Executive Hero Card (Readable before 3D loads, collapsible anytime) */}
          {heroVisible && !modalOpen && !chatOpen && (
            <section className="hero-instant-card" aria-label="Executive introduction">
              <div className="hero-instant-head">
                <span className="hero-instant-eyebrow">
                  AI Application Developer · 4× Published NLP Researcher
                </span>
                <button
                  type="button"
                  className="hero-close-btn"
                  onClick={() => setHeroVisible(false)}
                  aria-label="Hide intro card to explore full 3D studio"
                  title="Hide intro card"
                >
                  <X size={13} />
                </button>
              </div>
              <h1 className="hero-instant-title">Prethish G. A.</h1>
              <p className="hero-instant-desc">
                Building production AI applications, multi-agent &amp; voice systems, and
                peer-reviewed NLP models (0.93 F1 &amp; Rank #3 at NAACL 2025 · Veelead Solutions,
                ex-KESS · 40 GitHub repos).
              </p>
              <div className="hero-instant-actions">
                <button
                  type="button"
                  className="ql-btn-primary"
                  onClick={() => openHirePage()}
                >
                  Hire / B2B <ArrowUpRight size={14} />
                </button>
                <button
                  type="button"
                  className="ql-btn-ghost"
                  onClick={() => commandGoToStation('systems', true)}
                >
                  View Projects
                </button>
                <button
                  type="button"
                  className="hero-cv-link"
                  onClick={() => switchViewMode('cv')}
                >
                  1-Page CV
                </button>
              </div>
            </section>
          )}

          {/* Top-Right Minimal Controls Pill (KAG World + Ask Byte + Static View + Lamp + Audio + CV) */}
          <div className="floating-top-right">
            {(doorsOpen || insideHouse) && (
              <button
                type="button"
                className={`minimal-cv-pill ${insideHouse ? 'active-byte' : ''}`}
                onClick={() => {
                  studioSound.playSelect();
                  setModalOpen(false);
                  if (insideHouse) {
                    setInsideHouse(false);
                  } else {
                    setWorldOverview(false);
                    setHeroVisible(false);
                    setDoorsOpen(true);
                    setInsideHouse(true);
                  }
                }}
                title={
                  insideHouse
                    ? 'Exit studio back to 360° Orbital Observatory view (or press Esc)'
                    : 'Walk inside the open glass studio (WASD / click floor / drag to look)'
                }
              >
                {insideHouse ? <LogOut size={13} /> : <DoorOpen size={13} />}
                <span className="hide-sm">{insideHouse ? 'Exit to Orbit' : 'Enter Studio'}</span>
              </button>
            )}

            <button
              type="button"
              className={`minimal-cv-pill ${worldOverview ? 'active-byte' : ''}`}
              onClick={() => {
                studioSound.playSelect();
                setModalOpen(false);
                if (insideHouse) setInsideHouse(false);
                setWorldOverview((v) => {
                  const next = !v;
                  trackPortfolioEvent('kag_world_toggle', { enabled: next });
                  return next;
                });
              }}
              aria-label="Toggle 360-degree KAG Graph World overview"
              title="Zoom out to inspect the 360° KAG Graph Connection World"
            >
              <Share2 size={13} />
              <span className="hide-sm">KAG World</span>
            </button>

            <button
              type="button"
              className={`minimal-cv-pill ${chatOpen ? 'active-byte' : ''}`}
              onClick={handleDragonClick}
              title="Tap Byte the 3D Dragon or click here to open Curated KAG Assistant"
            >
              <MessageSquare size={13} />
              <span>
                <span className="hide-sm">Ask </span>Byte
              </span>
            </button>

            <button
              type="button"
              className="minimal-icon-pill"
              onClick={() => {
                trackPortfolioEvent('static_view_toggle', { enabled: true });
                setStaticReason('user');
                switchViewMode('static');
              }}
              aria-label="Switch to static non-3D view"
              title="Static View (Low-motion / Non-3D)"
            >
              <LayoutList size={15} />
            </button>

            <button
              type="button"
              className={`minimal-icon-pill ${lightingMode !== 'daylight' ? 'active-warm' : ''}`}
              onClick={toggleLighting}
              aria-label={`Switch lighting mode (current: ${lightingMode})`}
              title={
                lightingMode === 'evening'
                  ? 'Lighting: Venom Void (click for Studio Dusk)'
                  : lightingMode === 'dusk'
                  ? 'Lighting: Studio Dusk (click for Focus Mode)'
                  : 'Lighting: Focus Mode (click for Venom Void)'
              }
            >
              {lightingMode === 'daylight' ? <Sun size={15} /> : <LampDesk size={15} />}
            </button>

            <button
              type="button"
              className={`minimal-icon-pill minimal-sound-pill ${soundOn ? 'active' : ''}`}
              onClick={toggleSound}
              aria-label={soundOn ? 'Mute audio' : 'Enable subtle UI audio'}
              title={soundOn ? 'Sound: ON' : 'Sound: OFF'}
            >
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            <button
              type="button"
              className="minimal-cv-pill"
              onClick={() => switchViewMode('cv')}
            >
              <FileText size={14} />
              <span>
                <span className="hide-sm">1-Page </span>CV
              </span>
            </button>
          </div>

          {/* Optional Collapsible Touch / Mouse Walk Pad */}
          {showWalkPad && !modalOpen && (
            <div className="floating-walkpad-popover" aria-label="Directional walk controls">
              <div className="tactile-dpad">
                <button
                  type="button"
                  className="dpad-btn up"
                  aria-label="Walk forward"
                  onPointerDown={() => setMobileMoveVec({ x: 0, z: -1 })}
                  onPointerUp={() => setMobileMoveVec({ x: 0, z: 0 })}
                  onPointerLeave={() => setMobileMoveVec({ x: 0, z: 0 })}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  className="dpad-btn left"
                  aria-label="Walk left"
                  onPointerDown={() => setMobileMoveVec({ x: -1, z: 0 })}
                  onPointerUp={() => setMobileMoveVec({ x: 0, z: 0 })}
                  onPointerLeave={() => setMobileMoveVec({ x: 0, z: 0 })}
                >
                  <ArrowLeft size={15} />
                </button>
                <button
                  type="button"
                  className="dpad-btn down"
                  aria-label="Walk backward"
                  onPointerDown={() => setMobileMoveVec({ x: 0, z: 1 })}
                  onPointerUp={() => setMobileMoveVec({ x: 0, z: 0 })}
                  onPointerLeave={() => setMobileMoveVec({ x: 0, z: 0 })}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  className="dpad-btn right"
                  aria-label="Walk right"
                  onPointerDown={() => setMobileMoveVec({ x: 1, z: 0 })}
                  onPointerUp={() => setMobileMoveVec({ x: 0, z: 0 })}
                  onPointerLeave={() => setMobileMoveVec({ x: 0, z: 0 })}
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* Unified Centered Bottom Studio Dock: 4 Studio Stations + Dedicated Hire / B2B Page */}
          <nav className="studio-bottom-dock" aria-label="Studio navigation dock">
            {LAB_STATIONS.slice(0, 4).map((st) => {
              const isCurrent =
                (modalOpen && activeStation === st.id) ||
                (!modalOpen && nearStation === st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  className={`dock-item ${isCurrent ? 'active' : ''}`}
                  onMouseEnter={() => studioSound.playHover()}
                  onClick={() => commandGoToStation(st.id, true)}
                >
                  <span className="dock-num">{st.code}</span>
                  <span className="dock-label">{st.tabLabel}</span>
                </button>
              );
            })}

            <span className="dock-divider" aria-hidden="true" />

            <button
              type="button"
              className="dock-cta"
              onClick={() => openHirePage()}
            >
              Hire / B2B
            </button>

            <button
              type="button"
              className={`dock-pad-toggle ${showWalkPad ? 'active' : ''}`}
              onClick={() => setShowWalkPad((v) => !v)}
              aria-label="Toggle directional walk pad"
              title="Toggle on-screen walk arrows (or use WASD / click floor)"
            >
              <Gamepad2 size={15} />
            </button>
          </nav>

          {/* 2-Column Quick-Look Modal Sheet for the 4 Studio Stations */}
          <QuickLookModal
            open={modalOpen}
            activeStation={activeStation}
            data={data}
            preselectedGoal={preselectedGoal}
            onPreselectedGoalChange={setPreselectedGoal}
            onSelectStation={(st) => commandGoToStation(st, true)}
            onClose={() => setModalOpen(false)}
            onOpenExecutiveCV={(openEditor = false) => {
              setModalOpen(false);
              switchViewMode(openEditor && import.meta.env.DEV ? 'editor' : 'cv');
            }}
          />

          {/* Byte Curated KAG Studio Assistant */}
          <DragonKagChat
            open={chatOpen}
            data={data}
            externalPrompt={externalPrompt}
            onClose={() => setChatOpen(false)}
            onHighlightNodes={setHighlightedKagIds}
            onNavigateStation={(st, hireGoal) => {
              if (st === 'commission') {
                openHirePage(hireGoal);
                return;
              }
              setChatOpen(false);
              commandGoToStation(st, true);
            }}
            onOpenCV={() => {
              setChatOpen(false);
              switchViewMode('cv');
            }}
          />
        </main>
      )}

      {/* =====================================================================
          MODE B: NON-3D STATIC / REDUCED-MOTION / WEBGL FALLBACK VIEW
          ===================================================================== */}
      {viewMode === 'static' && (
        <>
          <StaticPortfolioView
            data={data}
            reason={staticReason}
            onEnter3D={() => switchViewMode('world')}
            onOpenHire={(goal) => openHirePage(goal)}
            onOpenCV={() => switchViewMode('cv')}
            onOpenByte={() => {
              trackPortfolioEvent('byte_open', { source: 'static_view' });
              setChatOpen(true);
            }}
          />
          <DragonKagChat
            open={chatOpen}
            data={data}
            externalPrompt={externalPrompt}
            onClose={() => setChatOpen(false)}
            onHighlightNodes={setHighlightedKagIds}
            onNavigateStation={(st, hireGoal) => {
              setChatOpen(false);
              if (st === 'commission') openHirePage(hireGoal);
              else switchViewMode('cv');
            }}
            onOpenCV={() => {
              setChatOpen(false);
              switchViewMode('cv');
            }}
          />
        </>
      )}

      {/* =====================================================================
          MODE C: DEDICATED FREELANCE vs. OFFICIAL B2B HIRE PAGE
          ===================================================================== */}
      {viewMode === 'hire' && (
        <HirePage
          data={data}
          initialGoal={preselectedGoal}
          onReturnToStudio={() =>
            switchViewMode(staticReason === 'webgl-unavailable' ? 'static' : 'world')
          }
          onOpenCV={() => switchViewMode('cv')}
        />
      )}

      {/* =====================================================================
          MODE D: CLEAN 1-PAGE EXECUTIVE CV / PRINTABLE A4 & US LETTER DOSSIER
          ===================================================================== */}
      {viewMode === 'cv' && (
        <ExecutiveCVPage
          data={data}
          onReturnTo3D={() =>
            switchViewMode(staticReason === 'webgl-unavailable' ? 'static' : 'world')
          }
          onSelectHireIn3D={(serviceTitle) =>
            openHirePage(serviceTitle ? `Inquiry regarding: ${serviceTitle}` : undefined)
          }
          onOpenOwnerEditor={() => {
            if (import.meta.env.DEV) switchViewMode('editor');
          }}
        />
      )}

      {/* =====================================================================
          MODE E: OWNER EDIT MODE (STRICTLY DEVELOPMENT-ONLY BUILD GUARD)
          ===================================================================== */}
      {import.meta.env.DEV && viewMode === 'editor' && (
        <SpecDataSheet
          data={data}
          onChange={setData}
          onReset={() => setData(initialPortfolioData)}
          onSwitchToLab={() => switchViewMode('cv')}
        />
      )}
    </div>
  );
};

export default App;
