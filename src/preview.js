/*
 * 미리보기 페이지: 두 화면(iframe)의 데이터를 바깥에서 들고 있다가
 * 바뀔 때마다 두 화면 모두에 보내 줍니다. (Firebase 역할을 흉내)
 */
import './base.css';
import './preview.css';
import { CONFIG } from './config.js';
import { applyOp } from './store.js';

let state = { topic: CONFIG.defaultTopic, drawings: [] };
const frames = () => [document.querySelector('#fDraw'), document.querySelector('#fScreen')];

function broadcast() {
  frames().forEach((f) => f.contentWindow?.postMessage({ type: 'icebreak-state', state }, '*'));
}

window.addEventListener('message', (e) => {
  const msg = e.data;
  if (msg?.type === 'icebreak-hello') broadcast();
  if (msg?.type === 'icebreak-op') {
    state = applyOp(structuredClone(state), msg.op, msg.arg);
    broadcast();
  }
});

/* 강의실 화면은 1600×900 크기로 만든 뒤, 칸에 맞게 줄여서 보여줍니다 */
const box = document.querySelector('#scaleBox');
const W = 1600, H = 900;
function fit() {
  const parent = box.parentElement;
  const k = Math.min(parent.clientWidth / W, 1);
  box.style.transform = `scale(${k})`;
  parent.style.height = `${H * k}px`;
}
new ResizeObserver(fit).observe(box.parentElement);

/* 보기 전환 */
document.querySelectorAll('.pv-tabs button').forEach((b) =>
  b.addEventListener('click', () => {
    document.querySelectorAll('.pv-tabs button').forEach((x) => x.classList.toggle('on', x === b));
    document.querySelector('.pv-stage').dataset.view = b.dataset.view;
    requestAnimationFrame(fit);
  })
);
