import './base.css';
import './screen.css';
import QRCode from 'qrcode';
import { CONFIG } from './config.js';
import { local, session } from './safe-storage.js';
import { startFloating, stopFloating } from './float.js';
import { saveAlbum } from './album.js';
import { subscribe, setTopic, setHidden, clearAll, storeMode } from './store.js';

const $ = (s) => document.querySelector(s);
const grid = $('#grid');
const cards = new Map(); // id -> 카드 요소
let firstRender = true;
let lastCount = -1;

/* ---------- 접속 QR 코드와 주소 ---------- */
// localhost로 열었으면, 휴대폰이 접속할 수 있는 내부 IP 주소로 바꿔서 보여줍니다.
const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
const origin = isLocal ? __LAN_ORIGIN__ : location.origin;
const joinUrl = `${origin}/draw.html`;
QRCode.toCanvas($('#qr'), joinUrl, { width: 360, margin: 1, color: { dark: '#2b2140' } });

/* ---------- 연결 상태 안내 ---------- */
const badge = $('#modeBadge');
function showBadge(text, kind = '') {
  badge.textContent = text;
  badge.className = `mode-badge ${kind}`;
}
const LOCAL_MSG = '⚠️ 로컬 모드: Firebase 설정 전이라 같은 브라우저 안에서만 전달돼요';
if (storeMode === 'local') showBadge(LOCAL_MSG, 'warn');
// 강사 버튼 동작이 실패하면 알려 주기
function report(promise) {
  Promise.resolve(promise).catch((err) => {
    console.error(err);
    showBadge('❌ 저장에 실패했어요. 인터넷 연결과 Firebase 설정을 확인해 주세요', 'error');
  });
}

/* ---------- 화면 그리기 ---------- */
let latest = { topic: '', drawings: [] };
subscribe((state) => {
  latest = state;
  $('#topic').textContent = state.topic;

  const ids = new Set(state.drawings.map((d) => d.id));
  // 지워진 그림 제거
  for (const [id, el] of cards) {
    if (!ids.has(id)) { el.remove(); cards.delete(id); }
  }
  // 새 그림 추가 (최신 그림이 맨 앞)
  for (const d of state.drawings) {
    let el = cards.get(d.id);
    if (!el) {
      el = makeCard(d);
      cards.set(d.id, el);
      grid.prepend(el);
      if (!firstRender) {
        el.classList.add('new');
        setTimeout(() => el.classList.remove('new'), 7000);
      }
    }
    el.classList.toggle('is-hidden', d.hidden);
  }

  const visible = state.drawings.filter((d) => !d.hidden).length;
  const countEl = $('#count');
  countEl.textContent = visible;
  if (!firstRender && visible !== lastCount) {
    countEl.classList.remove('bump');
    countEl.offsetWidth;
    countEl.classList.add('bump');
  }
  lastCount = visible;
  $('#empty').classList.toggle('hidden', visible > 0);
  firstRender = false;
});

function makeCard(d) {
  const el = document.createElement('div');
  el.className = 'card';
  const img = document.createElement('img');
  img.src = d.image;
  img.alt = `${d.nickname}의 그림`;
  const name = document.createElement('div');
  name.className = 'name';
  name.textContent = d.nickname;
  el.append(img);
  if (d.message) {
    const msg = document.createElement('div');
    msg.className = 'message';
    msg.textContent = d.message;
    el.append(msg);
  }
  el.append(name);
  el.addEventListener('click', () => {
    if (document.body.classList.contains('hide-mode')) {
      report(setHidden(d.id, !el.classList.contains('is-hidden')));
    } else {
      openViewer(d);
    }
  });
  return el;
}

/* ---------- 크게 보기 ---------- */
function openViewer(d) {
  $('#viewerImg').src = d.image;
  $('#viewerName').textContent = d.nickname;
  $('#viewerMsg').textContent = d.message || '';
  $('#viewer').classList.remove('hidden');
}
$('#viewer').addEventListener('click', () => $('#viewer').classList.add('hidden'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('#viewer').classList.add('hidden');
});

/* ---------- 공용 모달 ---------- */
function ask({ title, desc = '', value = '', type = 'text', okText = '확인', input = true, check }) {
  return new Promise((resolve) => {
    const modal = $('#modal');
    const box = $('#modalForm');
    const inp = $('#modalInput');
    $('#modalTitle').textContent = title;
    $('#modalDesc').textContent = desc;
    $('#modalOk').textContent = okText;
    inp.type = type;
    inp.value = value;
    inp.classList.toggle('hidden', !input);
    modal.classList.remove('hidden');
    if (input) setTimeout(() => inp.select(), 50);

    const close = (result) => {
      modal.classList.add('hidden');
      box.onsubmit = null;
      $('#modalOk').onclick = null;
      $('#modalCancel').onclick = null;
      resolve(result);
    };
    box.onsubmit = (e) => e.preventDefault();
    // 주의: onkeydown 핸들러가 false를 돌려주면 글자 입력이 막히므로, 아무것도 돌려주지 않게 씁니다.
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('#modalOk').click();
      }
    };
    $('#modalOk').onclick = () => {
      const v = input ? inp.value.trim() : true;
      if (check && !check(v)) {
        box.classList.remove('shake');
        box.offsetWidth;
        box.classList.add('shake');
        inp.select();
        return;
      }
      close(v);
    };
    $('#modalCancel').onclick = () => close(null);
  });
}

/* ---------- 강사 메뉴 ---------- */
const ADMIN_KEY = 'icebreak-admin';
function setAdmin(on) {
  $('#adminBar').classList.toggle('hidden', !on);
  $('#btnAdmin').classList.toggle('hidden', on);
  if (on) session.set(ADMIN_KEY, '1');
  else {
    session.remove(ADMIN_KEY);
    document.body.classList.remove('hide-mode');
  }
}
setAdmin(session.get(ADMIN_KEY) === '1');

$('#btnAdmin').onclick = async () => {
  const ok = await ask({
    title: '🔑 강사 비밀번호',
    type: 'password',
    check: (v) => v === CONFIG.adminPassword,
  });
  if (ok) setAdmin(true);
};
$('#btnLock').onclick = () => setAdmin(false);

$('#btnTopic').onclick = async () => {
  const topic = await ask({
    title: '✏️ 새 주제',
    desc: '참여자 화면에도 바로 바뀌어요.',
    value: $('#topic').textContent,
    check: (v) => v.length > 0,
  });
  if (topic) report(setTopic(topic));
};

/* ---------- 배치 방식: 둥둥 떠다니기 / 격자 ---------- */
const LAYOUT_KEY = 'icebreak-layout';
function setLayout(layout) {
  const float = layout === 'float';
  document.body.classList.toggle('float', float);
  $('#btnLayout').textContent = float ? '🔲 격자로 보기' : '🫧 둥둥 띄우기';
  local.set(LAYOUT_KEY, layout);
  float ? startFloating(grid) : stopFloating();
}
setLayout(local.get(LAYOUT_KEY) || 'float');
$('#btnLayout').onclick = () =>
  setLayout(document.body.classList.contains('float') ? 'grid' : 'float');

$('#btnHideMode').onclick = () => {
  const on = document.body.classList.toggle('hide-mode');
  $('#btnHideMode').textContent = on ? '✅ 숨기기 끝내기' : '🙈 그림 숨기기';
};

$('#btnAlbum').onclick = async () => {
  const btn = $('#btnAlbum');
  btn.disabled = true;
  btn.textContent = '⏳ 만드는 중…';
  try {
    const { pages, count } = await saveAlbum(latest);
    showBadge(`📸 그림 ${count}장을 A4 ${pages}쪽 PDF로 저장했어요`);
  } catch (err) {
    console.error(err);
    showBadge(`❌ ${err.message || '저장하지 못했어요'}`, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '📸 모음 저장';
    setTimeout(() => (storeMode === 'local' ? showBadge(LOCAL_MSG, 'warn') : badge.classList.add('hidden')), 4000);
  }
};

$('#btnReset').onclick = async () => {
  const ok = await ask({
    title: '🧹 전체 초기화',
    desc: '받은 그림을 모두 지울까요? 되돌릴 수 없어요.',
    input: false,
    okText: '모두 지우기',
  });
  if (ok) report(clearAll());
};
