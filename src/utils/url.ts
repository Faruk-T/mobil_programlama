import type { AppMode } from '../types/game';

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface ParsedRouteParams {
  mode: AppMode;
  roomCode: string | null;
  brokerIndex: number | null;
  forcedHost: boolean;
}

/**
 * Generates an unambiguous 4-character uppercase room code (e.g. "K7M2").
 */
export function generateRoomCode(): string {
  const bytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
  }
  return code;
}

export function sanitizeRoomCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length < 3 || cleaned.length > 8) return null;
  return cleaned;
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export function parseUrlParams(href: string = window.location.href): ParsedRouteParams {
  try {
    const url = new URL(href);
    const roomParam = sanitizeRoomCode(url.searchParams.get('room'));
    const brokerRaw = url.searchParams.get('b');
    const forcedHost = url.searchParams.get('host') === '1';
    const parsedBroker =
      brokerRaw !== null && /^[0-3]$/.test(brokerRaw) ? Number(brokerRaw) : null;

    if (roomParam) {
      return {
        mode: 'player',
        roomCode: roomParam,
        brokerIndex: parsedBroker,
        forcedHost: false,
      };
    }

    if (!forcedHost && isMobileViewport()) {
      return {
        mode: 'player',
        roomCode: null,
        brokerIndex: parsedBroker,
        forcedHost: false,
      };
    }

    return {
      mode: 'host',
      roomCode: null,
      brokerIndex: parsedBroker,
      forcedHost,
    };
  } catch {
    return {
      mode: isMobileViewport() ? 'player' : 'host',
      roomCode: null,
      brokerIndex: null,
      forcedHost: false,
    };
  }
}

/**
 * Dynamically builds the QR join URL preserving GitHub Pages subdirectory paths (e.g. /mobil_programlama/).
 */
export function buildPlayerJoinUrl(
  roomCode: string,
  brokerIndex?: number | null,
  baseHref: string = window.location.href,
): string {
  const url = new URL(baseHref);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room', roomCode.toUpperCase());
  if (brokerIndex !== null && brokerIndex !== undefined) {
    url.searchParams.set('b', String(brokerIndex));
  }
  return url.toString();
}

/**
 * Builds root URL for Host/Projector mode (`?host=1` when forced on narrow screens).
 */
export function buildHostRootUrl(
  forceHostParam: boolean = false,
  baseHref: string = window.location.href,
): string {
  const url = new URL(baseHref);
  url.search = '';
  url.hash = '';
  if (forceHostParam) {
    url.searchParams.set('host', '1');
  }
  return url.toString();
}

export function getDisplayRepoAddress(): string {
  return 'faruk-t.github.io/mobil_programlama';
}
