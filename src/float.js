/*
 * 둥둥 떠다니기 효과
 * ------------------------------------------------------------
 * 카드마다 위치(x, y)와 속도(vx, vy)를 두고,
 * 매 프레임마다 조금씩 움직이며 벽에 닿으면 튕겨 나옵니다.
 * 카드끼리 너무 가까우면 살짝 밀어내서 덜 겹치게 합니다.
 */
const MIN_SPEED = 25; // 초당 px
const MAX_SPEED = 70;
const bodies = new WeakMap(); // 카드 요소 -> { x, y, vx, vy, phase }

let running = false;
let container;
let lastTime = 0;

export function startFloating(el) {
  container = el;
  if (running) return;
  running = true;
  lastTime = performance.now();
  requestAnimationFrame(tick);
}

export function stopFloating() {
  running = false;
  if (!container) return;
  container.querySelectorAll('.card').forEach((c) => (c.style.transform = ''));
}

function randomVelocity() {
  const angle = Math.random() * Math.PI * 2;
  const speed = MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED);
  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
}

function tick(now) {
  if (!running) return;
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const W = container.clientWidth;
  const H = container.clientHeight;
  const cards = [...container.querySelectorAll('.card')].filter((c) => c.offsetParent);
  const n = Math.max(cards.length, 1);

  // 그림이 많아질수록 카드를 작게
  // 화면 높이에도 들어가도록 제한
  const w = Math.max(120, Math.min(300, (H - 20) / 1.55, Math.sqrt((W * H * 0.42) / (n * 1.45))));
  container.style.setProperty('--w', `${w}px`);

  const items = cards.map((el) => {
    let b = bodies.get(el);
    if (!b) {
      // 새 카드는 화면 가운데 근처에서 출발
      b = {
        x: W / 2 - w / 2 + (Math.random() - 0.5) * 80,
        y: H / 2 - el.offsetHeight / 2 + (Math.random() - 0.5) * 80,
        phase: Math.random() * Math.PI * 2,
        ...randomVelocity(),
      };
      bodies.set(el, b);
    }
    return { el, b, h: el.offsetHeight, paused: el.matches(':hover') };
  });

  // 서로 밀어내기
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i].b, c = items[j].b;
      const dx = c.x - a.x, dy = c.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const minDist = w * 1.05;
      if (dist < minDist) {
        const push = ((minDist - dist) / minDist) * 160 * dt;
        a.vx -= (dx / dist) * push; a.vy -= (dy / dist) * push;
        c.vx += (dx / dist) * push; c.vy += (dy / dist) * push;
      }
    }
  }

  for (const { el, b, h, paused } of items) {
    // 속도가 너무 느리거나 빠르지 않게
    const speed = Math.hypot(b.vx, b.vy) || 1;
    const target = Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed));
    b.vx *= target / speed;
    b.vy *= target / speed;

    if (!paused) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    // 벽에 닿으면 튕기기
    if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx); }
    if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy); }
    if (b.x > W - w) { b.x = Math.max(0, W - w); b.vx = -Math.abs(b.vx); }
    if (b.y > H - h) { b.y = Math.max(0, H - h); b.vy = -Math.abs(b.vy); }

    // 살랑살랑 흔들림
    const t = now / 1000;
    const bob = Math.sin(t * 1.3 + b.phase) * 6;
    const tilt = paused ? 0 : Math.sin(t * 0.7 + b.phase) * 5;
    el.style.transform = `translate(${b.x}px, ${b.y + bob}px) rotate(${tilt}deg)`;
  }

  requestAnimationFrame(tick);
}
