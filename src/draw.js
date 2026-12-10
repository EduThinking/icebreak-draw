import './base.css';
import './draw.css';
import { subscribe, addDrawing } from './store.js';
import { local } from './safe-storage.js';

const COLORS = ['#2b2140', '#ff4d4f', '#ff9f1c', '#ffd23f', '#3ddc97', '#4c6ef5'];
const SIZES = [4, 10, 20]; // 가늘게 / 보통 / 굵게 (화면 기준 px)
const NICK_KEY = 'icebreak-nickname';

const $ = (s) => document.querySelector(s);
const joinEl = $('#join');
const boardEl = $('#board');
const canvas = $('#canvas');
const ctx = canvas.getContext('2d');

let nickname = local.get(NICK_KEY) || '';
let color = COLORS[0];
let size = SIZES[1];
let erasing = false;
let dirty = false; // 무언가 그렸는지

/* ---------- 오늘의 주제 (실시간 반영) ---------- */
subscribe((state) => {
  document.querySelectorAll('[data-topic]').forEach((el) => (el.textContent = state.topic));
});

/* ---------- 닉네임 ---------- */
function enterBoard() {
  joinEl.classList.add('hidden');
  boardEl.classList.remove('hidden');
  $('#whoami').textContent = `👤 ${nickname}`;
  resizeCanvas();
}
$('#nickname').value = nickname;
// form 제출 대신 버튼 클릭과 Enter 키로 처리 (미리보기 등 폼이 막힌 환경 대비)
$('#joinForm').addEventListener('submit', (e) => e.preventDefault());
$('#joinBtn').addEventListener('click', join);
$('#nickname').addEventListener('keydown', (e) => e.key === 'Enter' && (e.preventDefault(), join()));
function join() {
  nickname = $('#nickname').value.trim();
  if (!nickname) return;
  local.set(NICK_KEY, nickname);
  enterBoard();
}
$('#whoami').addEventListener('click', () => {
  boardEl.classList.add('hidden');
  joinEl.classList.remove('hidden');
  $('#nickname').focus();
});
if (nickname) enterBoard();

/* ---------- 도구 ---------- */
const colorsEl = $('#colors');
COLORS.forEach((c, i) => {
  const b = document.createElement('button');
  b.className = 'swatch' + (i === 0 ? ' on' : '');
  b.style.background = c;
  b.setAttribute('aria-label', `색상 ${i + 1}`);
  b.onclick = () => {
    color = c;
    setEraser(false);
    colorsEl.querySelectorAll('.swatch').forEach((x) => x.classList.toggle('on', x === b));
  };
  colorsEl.append(b);
});

const sizesEl = $('#sizes');
SIZES.forEach((s, i) => {
  const b = document.createElement('button');
  b.className = 'size' + (i === 1 ? ' on' : '');
  b.innerHTML = `<i style="width:${s * 0.9 + 4}px;height:${s * 0.9 + 4}px"></i>`;
  b.setAttribute('aria-label', ['가늘게', '보통', '굵게'][i]);
  b.onclick = () => {
    size = s;
    sizesEl.querySelectorAll('.size').forEach((x) => x.classList.toggle('on', x === b));
  };
  sizesEl.append(b);
});

function setEraser(on) {
  erasing = on;
  $('#eraser').classList.toggle('on', on);
}
$('#eraser').onclick = () => setEraser(!erasing);
// 실수로 지우지 않도록, 2초 안에 한 번 더 눌러야 지워집니다.
let clearArmed = 0;
$('#clear').onclick = () => {
  if (dirty && Date.now() - clearArmed > 2000) {
    clearArmed = Date.now();
    return toast('한 번 더 누르면 모두 지워져요', true);
  }
  clearArmed = 0;
  clearCanvas();
};

/* ---------- 글쓰기: 그림 아래 한두 줄 ---------- */
const MAX_TEXT = 40;
const textBar = $('#textBar');
const textInput = $('#textInput');
const caption = $('#caption');
function getText() {
  // 줄바꿈은 최대 한 번(두 줄)까지만
  return textInput.value.replace(/\n{2,}/g, '\n').split('\n').slice(0, 2).join('\n').trim().slice(0, MAX_TEXT);
}
function updateCaption() {
  const t = getText();
  caption.textContent = t;
  caption.classList.toggle('hidden', !t);
  $('#textBtn').classList.toggle('on', !textBar.classList.contains('hidden') || !!t);
  if (t) $('#hint').style.opacity = 0;
  else if (!dirty) $('#hint').style.opacity = 1;
}
$('#textBtn').onclick = () => {
  const open = textBar.classList.toggle('hidden') === false;
  if (open) textInput.focus();
  updateCaption();
};
textInput.addEventListener('input', updateCaption);
textInput.addEventListener('keydown', (e) => {
  // 세 번째 줄은 만들지 않음
  if (e.key === 'Enter' && textInput.value.split('\n').length >= 2) e.preventDefault();
});
$('#textDone').onclick = () => {
  textBar.classList.add('hidden');
  textInput.blur();
  updateCaption();
};
function clearText() {
  textInput.value = '';
  textBar.classList.add('hidden');
  updateCaption();
}

/* ---------- 캔버스 ---------- */
function clearCanvas() {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
  dirty = false;
  $('#hint').style.opacity = 1;
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // 크기가 바뀌어도 그린 내용을 유지
  const old = dirty ? canvas.toDataURL() : null;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, rect.width, rect.height);
  if (old) {
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
    img.src = old;
  }
}
window.addEventListener('resize', resizeCanvas);

let drawing = false;
let last = null;
function pos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function stroke(a, b) {
  ctx.strokeStyle = erasing ? '#fff' : color;
  ctx.lineWidth = erasing ? size * 2.5 : size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}
canvas.addEventListener('pointerdown', (e) => {
  drawing = true;
  canvas.setPointerCapture(e.pointerId);
  last = pos(e);
  stroke(last, { x: last.x + 0.01, y: last.y }); // 점 찍기
  if (!erasing) {
    dirty = true;
    $('#hint').style.opacity = 0;
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (!drawing) return;
  const p = pos(e);
  stroke(last, p);
  last = p;
});
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) =>
  canvas.addEventListener(t, () => (drawing = false))
);

/* ---------- 보내기 ---------- */
function exportImage() {
  // 전송 용량을 줄이기 위해 가로 600px 이하 JPEG로 변환
  const max = 600;
  const scale = Math.min(1, max / canvas.width);
  const out = document.createElement('canvas');
  out.width = Math.round(canvas.width * scale);
  out.height = Math.round(canvas.height * scale);
  out.getContext('2d').drawImage(canvas, 0, 0, out.width, out.height);
  return out.toDataURL('image/jpeg', 0.8);
}

let toastTimer;
function toast(msg, warn = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('warn', warn);
  t.classList.remove('hidden');
  t.style.animation = 'none';
  t.offsetHeight; // 애니메이션 다시 시작
  t.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 1600);
}

/* ---------- 위로 쓸어 올려 보내기 ---------- */
const sendZone = $('#send');
const paper = $('.canvas-wrap');
const SWIPE_DISTANCE = 90; // 이만큼 올리면 전송 (px)
let swipe = null; // { startY, startTime }
let busy = false;

function movePaper(dy) {
  // dy: 위로 올린 거리. 올릴수록 살짝 작아지고 기울어집니다.
  const k = Math.min(dy / 400, 1);
  paper.style.transform = `translateY(${-dy}px) scale(${1 - k * 0.15}) rotate(${-k * 4}deg)`;
}

sendZone.addEventListener('pointerdown', (e) => {
  if (busy) return;
  sendZone.setPointerCapture(e.pointerId);
  swipe = { startY: e.clientY, startTime: performance.now() };
  paper.className = 'canvas-wrap';
});
sendZone.addEventListener('pointermove', (e) => {
  if (!swipe) return;
  movePaper(Math.max(0, swipe.startY - e.clientY));
});
sendZone.addEventListener('pointerup', (e) => {
  if (!swipe) return;
  const dy = swipe.startY - e.clientY;
  const speed = dy / (performance.now() - swipe.startTime); // px/ms
  swipe = null;
  // 충분히 올렸거나, 빠르게 휙 올렸거나, 그냥 톡 눌렀으면 보내기
  if (dy > SWIPE_DISTANCE || speed > 0.6 || Math.abs(dy) < 8) send();
  else snapBack();
});
sendZone.addEventListener('pointercancel', () => { swipe = null; snapBack(); });

function snapBack() {
  paper.className = 'canvas-wrap snap';
  paper.style.transform = '';
}

async function send() {
  const message = getText();
  if (!dirty && !message) {
    snapBack();
    paper.classList.add('no-way');
    return toast('먼저 얼굴을 그려 주세요 🙂', true);
  }
  busy = true;
  sendZone.classList.add('busy');
  try {
    await addDrawing({ nickname, image: exportImage(), message });
  } catch (err) {
    console.error(err);
    busy = false;
    sendZone.classList.remove('busy');
    snapBack();
    return toast('전송에 실패했어요. 다시 해 주세요', true);
  }
  // 1) 종이가 위로 날아감
  paper.className = 'canvas-wrap flying';
  paper.style.transform = `translateY(-120vh) scale(.6) rotate(-10deg)`;
  toast('전송 완료! 🎉');
  await wait(450);
  // 2) 새 종이가 아래에서 올라옴
  clearCanvas();
  clearText();
  paper.className = 'canvas-wrap';
  paper.style.transform = 'translateY(60px) scale(.95)';
  paper.style.opacity = 0;
  paper.offsetHeight;
  paper.className = 'canvas-wrap enter';
  paper.style.transform = '';
  paper.style.opacity = '';
  await wait(450);
  paper.className = 'canvas-wrap';
  busy = false;
  sendZone.classList.remove('busy');
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
