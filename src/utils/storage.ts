import type {
  HostPersistedState,
  PlayerLocalProfile,
  PlayerRoomProgress,
} from '../types/game';
import { generateRoomCode, sanitizeRoomCode } from './url';

const HOST_ACTIVE_ROOM_KEY = 'mp_w10_active_room';
const HOST_STATE_PREFIX = 'mp_w10_host_';
const PLAYER_PROFILE_KEY = 'mp_w10_player_profile';
const PLAYER_ROOM_PREFIX = 'mp_w10_player_room_';

/**
 * Flat solid avatar colors strictly avoiding AI purple/pink gradients.
 */
export const AVATAR_PALETTE = [
  '#3B82F6', // Slate Blue
  '#10B981', // 60 FPS Emerald
  '#F59E0B', // Amber
  '#EF4444', // Coral Red
  '#0EA5E9', // Sky Blue
  '#14B8A6', // Teal
  '#F97316', // Rebuild Orange
  '#22C55E', // Green
] as const;

export function pickAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore quota or private-browsing storage errors gracefully
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}

export function getOrCreateActiveHostRoomCode(): string {
  const existing = sanitizeRoomCode(safeGetItem(HOST_ACTIVE_ROOM_KEY));
  if (existing) return existing;
  const created = generateRoomCode();
  safeSetItem(HOST_ACTIVE_ROOM_KEY, created);
  return created;
}

export function setActiveHostRoomCode(roomCode: string): void {
  safeSetItem(HOST_ACTIVE_ROOM_KEY, roomCode.toUpperCase());
}

export function loadHostState(roomCode: string): HostPersistedState | null {
  const raw = safeGetItem(`${HOST_STATE_PREFIX}${roomCode.toUpperCase()}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as HostPersistedState;
    if (!parsed || parsed.roomCode !== roomCode.toUpperCase()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveHostState(state: HostPersistedState): void {
  safeSetItem(
    `${HOST_STATE_PREFIX}${state.roomCode.toUpperCase()}`,
    JSON.stringify(state),
  );
}

export function clearHostState(roomCode: string): void {
  safeRemoveItem(`${HOST_STATE_PREFIX}${roomCode.toUpperCase()}`);
}

export function loadOrCreatePlayerProfile(): PlayerLocalProfile {
  const raw = safeGetItem(PLAYER_PROFILE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as PlayerLocalProfile;
      if (parsed && typeof parsed.playerId === 'string') {
        return {
          playerId: parsed.playerId,
          nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
          avatarColor:
            parsed.avatarColor || pickAvatarColor(parsed.nickname || parsed.playerId),
        };
      }
    } catch {
      // Fall through to create a fresh profile
    }
  }

  const playerId = generateUuid();
  const profile: PlayerLocalProfile = {
    playerId,
    nickname: '',
    avatarColor: pickAvatarColor(playerId),
  };
  safeSetItem(PLAYER_PROFILE_KEY, JSON.stringify(profile));
  return profile;
}

export function savePlayerProfile(profile: PlayerLocalProfile): PlayerLocalProfile {
  const updated: PlayerLocalProfile = {
    ...profile,
    nickname: profile.nickname.trim(),
    avatarColor: pickAvatarColor(profile.nickname.trim() || profile.playerId),
  };
  safeSetItem(PLAYER_PROFILE_KEY, JSON.stringify(updated));
  return updated;
}

export function loadPlayerRoomProgress(roomCode: string): PlayerRoomProgress {
  const upper = roomCode.toUpperCase();
  const raw = safeGetItem(`${PLAYER_ROOM_PREFIX}${upper}`);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as PlayerRoomProgress;
      if (parsed && parsed.roomCode === upper) {
        return {
          roomCode: upper,
          joined: Boolean(parsed.joined),
          submittedAnswers: parsed.submittedAnswers ?? {},
          sentNotes: Array.isArray(parsed.sentNotes) ? parsed.sentNotes : [],
        };
      }
    } catch {
      // Fall through
    }
  }
  return {
    roomCode: upper,
    joined: false,
    submittedAnswers: {},
    sentNotes: [],
  };
}

export function savePlayerRoomProgress(progress: PlayerRoomProgress): void {
  safeSetItem(
    `${PLAYER_ROOM_PREFIX}${progress.roomCode.toUpperCase()}`,
    JSON.stringify(progress),
  );
}
