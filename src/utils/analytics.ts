/**
 * Lightweight, privacy-first interaction analytics utility.
 * Forwards events automatically to Plausible, Umami, or Google Analytics (gtag)
 * if configured on the host page, and keeps an in-memory session log for inspection.
 */

export type PortfolioEventName =
  | 'view_mode_change'
  | 'station_open'
  | 'kag_world_toggle'
  | 'static_view_toggle'
  | 'lighting_toggle'
  | 'byte_open'
  | 'byte_query'
  | 'hire_audience_switch'
  | 'hire_brief_copy'
  | 'hire_contact_click'
  | 'paper_verify_click'
  | 'cv_print';

interface TrackedEvent {
  name: PortfolioEventName;
  props?: Record<string, string | number | boolean>;
  timestamp: string;
}

const sessionEvents: TrackedEvent[] = [];

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: Record<string, unknown> }) => void;
    umami?: { track: (eventName: string, data?: Record<string, unknown>) => void };
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackPortfolioEvent(
  name: PortfolioEventName,
  props?: Record<string, string | number | boolean>
): void {
  const entry: TrackedEvent = {
    name,
    props,
    timestamp: new Date().toISOString(),
  };
  sessionEvents.push(entry);

  try {
    if (typeof window !== 'undefined') {
      if (typeof window.plausible === 'function') {
        window.plausible(name, props ? { props } : undefined);
      }
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(name, props);
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', name, props || {});
      }
    }
  } catch {
    // Analytics must never interrupt user flows
  }
}

export function getSessionAnalytics(): readonly TrackedEvent[] {
  return sessionEvents;
}
