import mqtt, { type MqttClient } from 'mqtt';
import type {
  AnswerPayload,
  AppMode,
  BrokerEndpoint,
  BroadcastGameState,
  ConnectionStatus,
  JoinPayload,
  NotePayload,
} from '../types/game';

export const MQTT_TOPIC_NAMESPACE = 'mp-hafta10-2026';

export const WSS_BROKERS: readonly BrokerEndpoint[] = [
  {
    index: 0,
    name: 'EMQX Public WSS',
    url: 'wss://broker.emqx.io:8084/mqtt',
    portLabel: '8084',
  },
  {
    index: 1,
    name: 'HiveMQ Public WSS',
    url: 'wss://broker.hivemq.com:8884/mqtt',
    portLabel: '8884',
  },
  {
    index: 2,
    name: 'Eclipse Kampüs 443',
    url: 'wss://mqtt.eclipseprojects.io:443/mqtt',
    portLabel: '443',
  },
  {
    index: 3,
    name: 'Mosquitto Public WSS',
    url: 'wss://test.mosquitto.org:8081/mqtt',
    portLabel: '8081',
  },
] as const;

export interface RoomTopics {
  state: string;
  join: string;
  answer: string;
  note: string;
  ping: string;
}

export function getRoomTopics(roomCode: string): RoomTopics {
  const base = `${MQTT_TOPIC_NAMESPACE}/${roomCode.toUpperCase()}`;
  return {
    state: `${base}/state`,
    join: `${base}/join`,
    answer: `${base}/answer`,
    note: `${base}/note`,
    ping: `${base}/ping`,
  };
}

export function makeAnswerDedupKey(playerId: string, questionIndex: number): string {
  return `${playerId}_${questionIndex}`;
}

/**
 * Races all 4 WSS brokers concurrently to pick the lowest-latency reachable endpoint.
 */
export async function discoverFastestBroker(
  timeoutMs: number = 3400,
): Promise<{ brokerIndex: number; latencyMs: number }> {
  return new Promise((resolve) => {
    let settled = false;
    const tempClients: MqttClient[] = [];

    const cleanupAll = () => {
      for (const c of tempClients) {
        try {
          c.end(true);
        } catch {
          // Ignore cleanup errors
        }
      }
    };

    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanupAll();
        resolve({ brokerIndex: 0, latencyMs: 24 });
      }
    }, timeoutMs);

    WSS_BROKERS.forEach((broker) => {
      const startedAt = performance.now();
      try {
        const probeClient = mqtt.connect(broker.url, {
          clientId: `mp10_probe_${broker.index}_${Math.random().toString(36).slice(2, 8)}`,
          clean: true,
          connectTimeout: timeoutMs,
          reconnectPeriod: 0,
          keepalive: 15,
        });
        tempClients.push(probeClient);

        probeClient.on('connect', () => {
          if (!settled) {
            settled = true;
            window.clearTimeout(timer);
            const rtt = Math.max(8, Math.round(performance.now() - startedAt));
            cleanupAll();
            resolve({ brokerIndex: broker.index, latencyMs: rtt });
          }
        });

        probeClient.on('error', () => {
          try {
            probeClient.end(true);
          } catch {
            // Ignore probe error
          }
        });
      } catch {
        // Ignore synchronous WebSocket constructor errors
      }
    });
  });
}

/**
 * Finds which of the 4 WSS brokers holds the retained room state when a student enters a 4-digit room code manually without `?b=`.
 */
export async function discoverBrokerWithRetainedRoom(
  roomCode: string,
  timeoutMs: number = 2800,
): Promise<{ brokerIndex: number; initialState: BroadcastGameState | null }> {
  const topics = getRoomTopics(roomCode);
  return new Promise((resolve) => {
    let settled = false;
    let firstConnectedIndex: number | null = null;
    const tempClients: MqttClient[] = [];

    const cleanupAll = () => {
      for (const c of tempClients) {
        try {
          c.end(true);
        } catch {
          // Ignore cleanup errors
        }
      }
    };

    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanupAll();
        resolve({
          brokerIndex: firstConnectedIndex ?? 0,
          initialState: null,
        });
      }
    }, timeoutMs);

    WSS_BROKERS.forEach((broker) => {
      try {
        const probe = mqtt.connect(broker.url, {
          clientId: `mp10_find_${broker.index}_${Math.random().toString(36).slice(2, 8)}`,
          clean: true,
          connectTimeout: timeoutMs,
          reconnectPeriod: 0,
          keepalive: 15,
        });
        tempClients.push(probe);

        probe.on('connect', () => {
          if (firstConnectedIndex === null) {
            firstConnectedIndex = broker.index;
          }
          probe.subscribe(topics.state, { qos: 1 });
        });

        probe.on('message', (topic: string, buffer: Uint8Array) => {
          if (settled || topic !== topics.state) return;
          try {
            const text = new TextDecoder().decode(buffer);
            const state = JSON.parse(text) as BroadcastGameState;
            if (state && state.roomCode === roomCode.toUpperCase()) {
              settled = true;
              window.clearTimeout(timer);
              cleanupAll();
              resolve({ brokerIndex: broker.index, initialState: state });
            }
          } catch {
            // Ignore malformed retained payload
          }
        });

        probe.on('error', () => {
          try {
            probe.end(true);
          } catch {
            // Ignore probe error
          }
        });
      } catch {
        // Ignore WebSocket errors
      }
    });
  });
}

export interface TransportCallbacks {
  onStatusChange?: (
    status: ConnectionStatus,
    brokerIndex: number,
    latencyMs: number,
  ) => void;
  onStateReceived?: (state: BroadcastGameState) => void;
  onJoinReceived?: (payload: JoinPayload) => void;
  onAnswerReceived?: (payload: AnswerPayload) => void;
  onNoteReceived?: (payload: NotePayload) => void;
}

interface LocalBroadcastEnvelope {
  topic: 'state' | 'join' | 'answer' | 'note';
  payload: unknown;
}

export class MqttRoomTransport {
  private readonly role: AppMode;
  private readonly roomCode: string;
  private readonly topics: RoomTopics;
  private readonly callbacks: TransportCallbacks;
  private readonly clientTag: string;

  private client: MqttClient | null = null;
  private localChannel: BroadcastChannel | null = null;
  private brokerIndex: number;
  private status: ConnectionStatus = 'connecting';
  private latencyMs: number = 18;
  private destroyed = false;

  private pingTimerId: number | null = null;
  private lastPingNonce: string | null = null;
  private lastPingSentAt = 0;

  private throttleTimerId: number | null = null;
  private lastStateBroadcastAt = 0;
  private pendingThrottledState: BroadcastGameState | null = null;
  private lastRetainedState: BroadcastGameState | null = null;

  private readonly handleVisibilityOrOnline = () => {
    if (this.destroyed) return;
    if (document.visibilityState === 'visible') {
      if (!this.client || !this.client.connected) {
        this.connectToBroker(this.brokerIndex);
      } else {
        this.subscribeRoleTopics();
        this.sendPing();
      }
    }
  };

  constructor(options: {
    role: AppMode;
    roomCode: string;
    initialBrokerIndex?: number | null;
    callbacks: TransportCallbacks;
  }) {
    this.role = options.role;
    this.roomCode = options.roomCode.toUpperCase();
    this.topics = getRoomTopics(this.roomCode);
    this.callbacks = options.callbacks;
    this.brokerIndex =
      options.initialBrokerIndex !== null &&
      options.initialBrokerIndex !== undefined &&
      options.initialBrokerIndex >= 0 &&
      options.initialBrokerIndex < WSS_BROKERS.length
        ? options.initialBrokerIndex
        : 0;
    this.clientTag = `mp10_${this.role}_${this.roomCode}_${Math.random()
      .toString(36)
      .slice(2, 9)}`;

    this.setupLocalBroadcastChannel();
    document.addEventListener('visibilitychange', this.handleVisibilityOrOnline);
    window.addEventListener('online', this.handleVisibilityOrOnline);
  }

  public async start(autoDiscoverFastest: boolean = false): Promise<void> {
    if (this.destroyed) return;
    if (autoDiscoverFastest) {
      this.emitStatus('connecting');
      const fastest = await discoverFastestBroker();
      if (this.destroyed) return;
      this.brokerIndex = fastest.brokerIndex;
      this.latencyMs = fastest.latencyMs;
    }
    this.connectToBroker(this.brokerIndex);
  }

  public switchBroker(nextBrokerIndex: number): void {
    if (
      this.destroyed ||
      nextBrokerIndex < 0 ||
      nextBrokerIndex >= WSS_BROKERS.length
    ) {
      return;
    }
    this.brokerIndex = nextBrokerIndex;
    this.connectToBroker(nextBrokerIndex);
  }

  public getBrokerIndex(): number {
    return this.brokerIndex;
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public getLatencyMs(): number {
    return this.latencyMs;
  }

  /**
   * Immediately publishes retained game state (`qos: 1, retain: true`).
   */
  public publishStateImmediate(state: BroadcastGameState): void {
    if (this.destroyed) return;
    if (this.throttleTimerId !== null) {
      window.clearTimeout(this.throttleTimerId);
      this.throttleTimerId = null;
    }
    this.pendingThrottledState = null;
    this.performStatePublish(state);
  }

  /**
   * Throttles `state` broadcasts to 200ms so 30 simultaneous answers cause zero frame drops.
   */
  public publishStateThrottled(
    state: BroadcastGameState,
    intervalMs: number = 200,
  ): void {
    if (this.destroyed) return;
    const now = Date.now();
    const elapsed = now - this.lastStateBroadcastAt;

    if (elapsed >= intervalMs && this.throttleTimerId === null) {
      this.performStatePublish(state);
      return;
    }

    this.pendingThrottledState = state;
    if (this.throttleTimerId === null) {
      const waitMs = Math.max(30, intervalMs - elapsed);
      this.throttleTimerId = window.setTimeout(() => {
        this.throttleTimerId = null;
        if (this.pendingThrottledState && !this.destroyed) {
          const latest = this.pendingThrottledState;
          this.pendingThrottledState = null;
          this.performStatePublish(latest);
        }
      }, waitMs);
    }
  }

  public publishJoin(payload: JoinPayload): void {
    this.publishJson(this.topics.join, payload, false);
    this.postLocal('join', payload);
  }

  public publishAnswer(payload: AnswerPayload): void {
    this.publishJson(this.topics.answer, payload, false);
    this.postLocal('answer', payload);
  }

  public publishNote(payload: NotePayload): void {
    this.publishJson(this.topics.note, payload, false);
    this.postLocal('note', payload);
  }

  public destroy(): void {
    this.destroyed = true;
    document.removeEventListener('visibilitychange', this.handleVisibilityOrOnline);
    window.removeEventListener('online', this.handleVisibilityOrOnline);

    if (this.pingTimerId !== null) {
      window.clearInterval(this.pingTimerId);
      this.pingTimerId = null;
    }
    if (this.throttleTimerId !== null) {
      window.clearTimeout(this.throttleTimerId);
      this.throttleTimerId = null;
    }
    if (this.client) {
      try {
        this.client.end(true);
      } catch {
        // Ignore end error
      }
      this.client = null;
    }
    if (this.localChannel) {
      try {
        this.localChannel.close();
      } catch {
        // Ignore close error
      }
      this.localChannel = null;
    }
  }

  private performStatePublish(state: BroadcastGameState): void {
    this.lastStateBroadcastAt = Date.now();
    this.lastRetainedState = state;
    this.publishJson(this.topics.state, state, true);
    this.postLocal('state', state);
  }

  private publishJson(topic: string, data: unknown, retain: boolean): void {
    if (!this.client) return;
    try {
      this.client.publish(topic, JSON.stringify(data), {
        qos: 1,
        retain,
      });
    } catch {
      // Ignore transient publish failure; mqtt.js queues qos: 1 packets while reconnecting
    }
  }

  private connectToBroker(index: number): void {
    if (this.destroyed) return;

    if (this.client) {
      try {
        this.client.removeAllListeners();
        this.client.end(true);
      } catch {
        // Ignore teardown error
      }
      this.client = null;
    }

    if (this.pingTimerId !== null) {
      window.clearInterval(this.pingTimerId);
      this.pingTimerId = null;
    }

    const broker = WSS_BROKERS[index] ?? WSS_BROKERS[0];
    this.emitStatus('connecting');
    const connectStartedAt = performance.now();

    try {
      const client = mqtt.connect(broker.url, {
        clientId: `${this.clientTag}_b${broker.index}_${Math.random()
          .toString(36)
          .slice(2, 5)}`,
        clean: true,
        connectTimeout: 6000,
        reconnectPeriod: 2200,
        keepalive: 25,
      });

      this.client = client;

      client.on('connect', () => {
        if (this.destroyed || this.client !== client) return;
        const connectRtt = Math.round(performance.now() - connectStartedAt);
        if (connectRtt > 0 && connectRtt < 900) {
          this.latencyMs = Math.max(9, Math.min(250, Math.round(connectRtt / 3)));
        }
        this.emitStatus('connected');
        this.subscribeRoleTopics();

        // Re-seed retained state when host switches brokers so newly joining phones sync immediately
        if (this.role === 'host' && this.lastRetainedState) {
          this.publishJson(
            this.topics.state,
            { ...this.lastRetainedState, brokerIndex: this.brokerIndex },
            true,
          );
        }

        this.startPingLoop();
      });

      client.on('reconnect', () => {
        if (this.destroyed || this.client !== client) return;
        this.emitStatus('reconnecting');
      });

      client.on('offline', () => {
        if (this.destroyed || this.client !== client) return;
        this.emitStatus('offline');
      });

      client.on('error', () => {
        if (this.destroyed || this.client !== client) return;
        if (this.status === 'connecting') {
          this.emitStatus('reconnecting');
        }
      });

      client.on('message', (topic: string, buffer: Uint8Array) => {
        if (this.destroyed) return;
        this.handleIncomingMqttMessage(topic, buffer);
      });
    } catch {
      this.emitStatus('offline');
    }
  }

  private subscribeRoleTopics(): void {
    if (!this.client || !this.client.connected) return;
    const subs: string[] = [this.topics.ping];
    if (this.role === 'host') {
      subs.push(this.topics.join, this.topics.answer, this.topics.note);
    } else {
      subs.push(this.topics.state);
    }
    this.client.subscribe(subs, { qos: 1 });
  }

  private startPingLoop(): void {
    if (this.pingTimerId !== null) {
      window.clearInterval(this.pingTimerId);
    }
    this.sendPing();
    this.pingTimerId = window.setInterval(() => {
      this.sendPing();
    }, 12000);
  }

  private sendPing(): void {
    if (!this.client || !this.client.connected) return;
    const nonce = `${this.clientTag}_${Date.now()}`;
    this.lastPingNonce = nonce;
    this.lastPingSentAt = performance.now();
    try {
      this.client.publish(this.topics.ping, JSON.stringify({ nonce }), {
        qos: 0,
        retain: false,
      });
    } catch {
      // Ignore ping error
    }
  }

  private handleIncomingMqttMessage(topic: string, buffer: Uint8Array): void {
    let text = '';
    try {
      text = new TextDecoder().decode(buffer);
    } catch {
      return;
    }
    if (!text) return;

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return;
    }

    if (topic === this.topics.ping) {
      const data = parsed as { nonce?: string };
      if (data?.nonce && data.nonce === this.lastPingNonce) {
        const rtt = Math.max(8, Math.round((performance.now() - this.lastPingSentAt) / 2));
        this.latencyMs = rtt;
        this.emitStatus('connected');
      }
      return;
    }

    if (topic === this.topics.state && this.role === 'player') {
      this.callbacks.onStateReceived?.(parsed as BroadcastGameState);
      return;
    }

    if (this.role === 'host') {
      if (topic === this.topics.join) {
        this.callbacks.onJoinReceived?.(parsed as JoinPayload);
      } else if (topic === this.topics.answer) {
        this.callbacks.onAnswerReceived?.(parsed as AnswerPayload);
      } else if (topic === this.topics.note) {
        this.callbacks.onNoteReceived?.(parsed as NotePayload);
      }
    }
  }

  private setupLocalBroadcastChannel(): void {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      this.localChannel = new BroadcastChannel(
        `${MQTT_TOPIC_NAMESPACE}-${this.roomCode}`,
      );
      this.localChannel.onmessage = (ev: MessageEvent<LocalBroadcastEnvelope>) => {
        if (this.destroyed || !ev.data) return;
        const { topic, payload } = ev.data;
        if (topic === 'state' && this.role === 'player') {
          this.callbacks.onStateReceived?.(payload as BroadcastGameState);
        } else if (this.role === 'host') {
          if (topic === 'join') {
            this.callbacks.onJoinReceived?.(payload as JoinPayload);
          } else if (topic === 'answer') {
            this.callbacks.onAnswerReceived?.(payload as AnswerPayload);
          } else if (topic === 'note') {
            this.callbacks.onNoteReceived?.(payload as NotePayload);
          }
        }
      };
    } catch {
      this.localChannel = null;
    }
  }

  private postLocal(
    topic: LocalBroadcastEnvelope['topic'],
    payload: unknown,
  ): void {
    if (!this.localChannel) return;
    try {
      this.localChannel.postMessage({ topic, payload });
    } catch {
      // Ignore BroadcastChannel cloning error
    }
  }

  private emitStatus(nextStatus: ConnectionStatus): void {
    this.status = nextStatus;
    this.callbacks.onStatusChange?.(nextStatus, this.brokerIndex, this.latencyMs);
  }
}
