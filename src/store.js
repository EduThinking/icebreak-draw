/*
 * 데이터 저장소
 * ------------------------------------------------------------
 * 화면 코드(draw.js, screen.js)는 아래 다섯 함수만 사용합니다.
 *   subscribe(fn), setTopic(topic), addDrawing({nickname, image, message}), setHidden(id, hidden), clearAll()
 *
 * 실제로 데이터를 주고받는 방법은 상황에 따라 자동으로 고릅니다.
 *   'firebase' : src/firebase-config.js 에 설정값이 있으면 Firebase Realtime Database 사용
 *                → 휴대폰과 강의실 화면이 인터넷으로 실시간 연결됩니다.
 *   'preview'  : preview.html 안에 들어 있을 때. 바깥 페이지와 postMessage로 주고받음
 *   'local'    : 설정값이 없을 때. 같은 브라우저의 탭끼리 localStorage + BroadcastChannel
 */
import { CONFIG } from './config.js';
import { firebaseConfig } from './firebase-config.js';
import { local } from './safe-storage.js';

const inPreview = window.parent !== window && new URLSearchParams(location.search).has('preview');

/** 지금 쓰는 방법: 'firebase' | 'preview' | 'local' */
export const storeMode = inPreview ? 'preview' : firebaseConfig.apiKey ? 'firebase' : 'local';

const listeners = new Set();
let current = emptyState();

function emptyState() {
  return { topic: CONFIG.defaultTopic, drawings: [] };
}
function emit(state) {
  current = state;
  listeners.forEach((fn) => fn(state));
}

/** 상태를 바꾸는 규칙 (로컬·미리보기 모드에서 사용) */
export function applyOp(state, op, arg) {
  if (op === 'setTopic') state.topic = arg;
  if (op === 'addDrawing') {
    state.drawings.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      nickname: arg.nickname,
      image: arg.image, // JPEG data URL
      ...(arg.message ? { message: arg.message } : {}), // 그림 아래 한두 줄 글 (선택)
      createdAt: Date.now(),
      hidden: false,
    });
  }
  if (op === 'setHidden') {
    const d = state.drawings.find((x) => x.id === arg.id);
    if (d) d.hidden = arg.hidden;
  }
  if (op === 'clearAll') state.drawings = [];
  return state;
}

/* ============================================================
 * 1) Firebase Realtime Database
 *    rooms/{방이름}/topic            : 오늘의 주제
 *    rooms/{방이름}/drawings/{id}    : { nickname, image, createdAt, hidden }
 * ============================================================ */
let fb = null; // Firebase 함수와 방 위치를 담아 둠 (불러온 뒤)

async function startFirebase() {
  // 로컬 모드에서는 Firebase 코드를 내려받지 않도록, 필요할 때만 불러옵니다.
  const { initializeApp } = await import('firebase/app');
  const db = await import('firebase/database');
  const app = initializeApp(firebaseConfig);
  const database = db.getDatabase(app);

  // 개발용: .env.local 에 VITE_FIREBASE_EMULATOR=127.0.0.1:9000 이 있으면 에뮬레이터에 연결
  const emu = import.meta.env.VITE_FIREBASE_EMULATOR;
  if (emu) {
    const [host, port] = emu.split(':');
    db.connectDatabaseEmulator(database, host, Number(port));
  }

  const room = db.ref(database, `rooms/${CONFIG.room}`);
  fb = { db, room };

  db.onValue(room, (snap) => {
    const v = snap.val() || {};
    const drawings = Object.entries(v.drawings || {})
      .map(([id, d]) => ({ id, hidden: false, ...d }))
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    emit({ topic: v.topic || CONFIG.defaultTopic, drawings });
  });
}

// 인터넷이 끊겼을 때 무한정 기다리지 않도록 시간 제한
function withTimeout(promise, ms = 10000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('시간 초과')), ms)),
  ]);
}
const ready = storeMode === 'firebase' ? startFirebase() : Promise.resolve();

const firebaseOps = {
  setTopic: (topic) => fb.db.set(fb.db.child(fb.room, 'topic'), topic),
  addDrawing: ({ nickname, image, message }) =>
    fb.db.set(fb.db.push(fb.db.child(fb.room, 'drawings')), {
      nickname,
      image,
      ...(message ? { message } : {}),
      createdAt: fb.db.serverTimestamp(),
      hidden: false,
    }),
  setHidden: ({ id, hidden }) => fb.db.set(fb.db.child(fb.room, `drawings/${id}/hidden`), hidden),
  clearAll: () => fb.db.remove(fb.db.child(fb.room, 'drawings')),
};

/* ============================================================
 * 2) 미리보기: 바깥 페이지(preview.html)가 데이터를 들고 있음
 * ============================================================ */
if (storeMode === 'preview') {
  window.addEventListener('message', (e) => {
    if (e.data?.type === 'icebreak-state') emit(e.data.state);
  });
  window.parent.postMessage({ type: 'icebreak-hello' }, '*');
}

/* ============================================================
 * 3) 로컬: 같은 브라우저의 탭끼리
 * ============================================================ */
const KEY = 'icebreak-state-v1';
const channel = storeMode === 'local' && 'BroadcastChannel' in window ? new BroadcastChannel('icebreak') : null;

function readLocal() {
  try {
    const s = JSON.parse(local.get(KEY));
    if (s && Array.isArray(s.drawings)) return s;
  } catch {}
  return emptyState();
}
function writeLocal(state) {
  // localStorage 용량(약 5MB)이 차면 오래된 그림부터 지웁니다.
  while (!local.set(KEY, JSON.stringify(state)) && state.drawings.length) state.drawings.shift();
  channel?.postMessage('changed');
  emit(readLocal());
}
if (storeMode === 'local') {
  current = readLocal();
  channel?.addEventListener('message', () => emit(readLocal()));
  window.addEventListener('storage', (e) => e.key === KEY && emit(readLocal()));
}

/* ============================================================
 * 화면에서 쓰는 함수들
 * ============================================================ */
async function run(op, arg) {
  if (storeMode === 'firebase') {
    await withTimeout(ready);
    return withTimeout(firebaseOps[op](arg));
  }
  if (storeMode === 'preview') return window.parent.postMessage({ type: 'icebreak-op', op, arg }, '*');
  writeLocal(applyOp(readLocal(), op, arg));
}

/** 상태가 바뀔 때마다 fn(state) 호출. 처음 한 번은 바로 호출됩니다. */
export function subscribe(fn) {
  listeners.add(fn);
  fn(current);
  return () => listeners.delete(fn);
}
export const setTopic = (topic) => run('setTopic', topic);
export const addDrawing = ({ nickname, image, message = '' }) => run('addDrawing', { nickname, image, message });
export const setHidden = (id, hidden) => run('setHidden', { id, hidden });
export const clearAll = () => run('clearAll');
