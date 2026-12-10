/*
 * 데이터 저장소 (임시 버전)
 * ------------------------------------------------------------
 * 지금은 Firebase 없이 두 가지 방법으로 그림을 주고받습니다.
 *  1) 보통 실행: 같은 브라우저의 탭끼리 localStorage + BroadcastChannel
 *  2) 미리보기(preview.html): 두 화면이 한 페이지 안에 들어 있으므로
 *     바깥 페이지가 데이터를 들고 있고, postMessage로 주고받습니다.
 * 나중에 Firebase로 바꿀 때는 이 파일의 함수 내용만 바꾸면 되고,
 * draw.js / screen.js 는 그대로 둘 수 있게 함수 모양을 맞춰 두었습니다.
 */
import { CONFIG } from './config.js';
import { local } from './safe-storage.js';

const KEY = 'icebreak-state-v1';
const listeners = new Set();
const inPreview = window.parent !== window && new URLSearchParams(location.search).has('preview');

function emptyState() {
  return { topic: CONFIG.defaultTopic, drawings: [] };
}

/* ---------- 상태를 바꾸는 규칙 (두 방법이 함께 씀) ---------- */
export function applyOp(state, op, arg) {
  if (op === 'setTopic') state.topic = arg;
  if (op === 'addDrawing') {
    state.drawings.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      nickname: arg.nickname,
      image: arg.image, // JPEG data URL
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

/* ---------- 방법 2: 미리보기 ---------- */
let previewState = emptyState();
if (inPreview) {
  window.addEventListener('message', (e) => {
    if (e.data?.type === 'icebreak-state') {
      previewState = e.data.state;
      listeners.forEach((fn) => fn(previewState));
    }
  });
  window.parent.postMessage({ type: 'icebreak-hello' }, '*');
}

/* ---------- 방법 1: 같은 브라우저의 탭끼리 ---------- */
const channel = !inPreview && 'BroadcastChannel' in window ? new BroadcastChannel('icebreak') : null;

function read() {
  if (inPreview) return previewState;
  try {
    const s = JSON.parse(local.get(KEY));
    if (s && Array.isArray(s.drawings)) return s;
  } catch {}
  return emptyState();
}

function write(state) {
  // localStorage 용량(약 5MB)이 차면 오래된 그림부터 지웁니다.
  while (!local.set(KEY, JSON.stringify(state)) && state.drawings.length) {
    state.drawings.shift();
  }
  channel?.postMessage('changed');
  emit();
}

function emit() {
  const s = read();
  listeners.forEach((fn) => fn(s));
}

if (!inPreview) {
  channel?.addEventListener('message', emit);
  window.addEventListener('storage', (e) => e.key === KEY && emit());
}

function run(op, arg) {
  if (inPreview) window.parent.postMessage({ type: 'icebreak-op', op, arg }, '*');
  else write(applyOp(read(), op, arg));
}

/* ---------- 화면에서 쓰는 함수들 ---------- */
/** 상태가 바뀔 때마다 fn(state) 호출. 처음 한 번은 바로 호출됩니다. */
export function subscribe(fn) {
  listeners.add(fn);
  fn(read());
  return () => listeners.delete(fn);
}
export const setTopic = (topic) => run('setTopic', topic);
export const addDrawing = ({ nickname, image }) => run('addDrawing', { nickname, image });
export const setHidden = (id, hidden) => run('setHidden', { id, hidden });
export const clearAll = () => run('clearAll');
