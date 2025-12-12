// Lightweight WebSocket service that connects to the backend and dispatches
// incoming unified-envelope messages ({ type, timestamp, payload }).
// Consumers can subscribe to message types via `on(type, cb)`.

import { decryptFromHex } from './crypto';

type Envelope = { type: string; timestamp: number; payload: unknown };

type Callback = (env: Envelope) => void;
type StatusCallback = (connected: boolean) => void;

const listeners: Map<string, Set<Callback>> = new Map();
const statusListeners: Set<StatusCallback> = new Set();
let ws: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let backoff = 1000;

function emit(env: Envelope) {
  const set = listeners.get(env.type);
  if (set) {
    for (const cb of set) cb(env);
  }
}

function emitStatus(connected: boolean) {
  for (const cb of statusListeners) cb(connected);
}

function getWsUrl() {
  const api = import.meta.env.VITE_API_URL || '';
  if (!api) {
    // fallback to same origin
    const loc = globalThis.location;
    return `${loc.protocol === 'https:' ? 'wss' : 'ws'}://${loc.host}`;
  }
  // replace http/https with ws/wss
  return api.replace(/^http/, 'ws');
}

export function connect() {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

  const url = getWsUrl();
  try {
    ws = new WebSocket(url);
  } catch (err) {
    console.error('Failed to create WebSocket:', err instanceof Error ? err.message : err);
    scheduleReconnect();
    return;
  }

  ws.onopen = () => {
    console.info('✓ WebSocket connected to', url);
    backoff = 1000;
    emitStatus(true);
  };

  ws.onmessage = async (ev) => {
    try {
      let data: unknown;
      const raw = ev.data;
      let isEncrypted = false;
      
      // 🔐 Try to decrypt if it looks like hex (no { character)
      if (typeof raw === 'string' && !raw.includes('{')) {
        try {
          const decrypted = await decryptFromHex(raw);
          data = JSON.parse(decrypted);
          isEncrypted = true;
          console.log('🔓 DECRYPTED:', typeof data === 'object' && data && 'type' in data ? (data as Envelope).type : 'unknown', `(${raw.length} bytes)`);
        } catch (error_) {
          console.warn('⚠️ Decryption failed, trying plain JSON:', error_ instanceof Error ? error_.message : String(error_));
          data = JSON.parse(raw);
        }
      } else {
        // Looks like JSON
        data = JSON.parse(raw);
      }
      
      // Expect envelope { type, timestamp, payload }
      if (typeof data === 'object' && data !== null && 'type' in data && 'timestamp' in data) {
        console.log(isEncrypted ? '🔐 Secure message:' : '📩 Received:', (data as Envelope).type, (data as Envelope).payload);
        emit(data as Envelope);
      }
    } catch (e) {
      console.debug('WS parse error', e);
    }
  };

  ws.onclose = () => {
    console.warn('⚠ WebSocket closed — scheduling reconnect');
    emitStatus(false);
    scheduleReconnect();
  };

  ws.onerror = (e) => {
    console.error('❌ WebSocket error', e);
    emitStatus(false);
    ws?.close();
  };
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectTimer = globalThis.setTimeout(() => {
    reconnectTimer = null;
    backoff = Math.min(backoff * 1.5, 30000);
    connect();
  }, backoff);
}

export function on(type: string, cb: Callback) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  const set = listeners.get(type);
  if (set) set.add(cb);
  // Lazy connect when first listener added
  connect();
  return () => off(type, cb);
}

export function off(type: string, cb: Callback) {
  const set = listeners.get(type);
  if (!set) return;
  set.delete(cb);
  if (set.size === 0) listeners.delete(type);
}

export function close() {
  if (reconnectTimer !== null) {
    clearTimeout(reconnectTimer);
  }
  reconnectTimer = null;
  ws?.close();
  ws = null;
  listeners.clear();
  statusListeners.clear();
}

export function onStatusChange(cb: StatusCallback) {
  statusListeners.add(cb);
  // Immediately call with current status
  if (ws && ws.readyState === WebSocket.OPEN) {
    cb(true);
  }
  return () => statusListeners.delete(cb);
}

export function isConnected(): boolean {
  return ws !== null && ws.readyState === WebSocket.OPEN;
}

export default { connect, on, off, close, onStatusChange, isConnected };
