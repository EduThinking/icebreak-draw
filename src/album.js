/*
 * 📸 모음 저장: 받은 그림을 닉네임·글과 함께 격자로 정리해 A4 가로 PDF로 저장
 * ------------------------------------------------------------
 * - 한 페이지에 5칸 × 2줄 = 10장. 그림이 더 많으면 페이지가 늘어납니다.
 * - 페이지마다 위쪽에 주제와 날짜, 아래쪽에 쪽 번호를 넣습니다.
 * - 숨긴 그림은 넣지 않습니다.
 */
const W = 1754, H = 1240; // A4 가로, 약 150dpi
const COLS = 5, ROWS = 2, PER_PAGE = COLS * ROWS;
const M = 60; // 바깥 여백
const FONT = "'Pretendard Variable', Pretendard, system-ui, sans-serif";
const C = { bg: '#fff8ec', ink: '#2b2140', muted: '#7a6f8f', yellow: '#ffd23f', line: '#eee3d0', accent: '#ff6b4a' };

export async function saveAlbum({ topic, drawings }) {
  const items = drawings.filter((d) => !d.hidden);
  if (!items.length) throw new Error('저장할 그림이 없어요');

  await document.fonts?.ready;
  const images = await Promise.all(items.map((d) => loadImage(d.image)));
  const date = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
  const pageCount = Math.ceil(items.length / PER_PAGE);

  const { jsPDF } = await import('jspdf'); // 저장할 때만 불러옴
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  for (let p = 0; p < pageCount; p++) {
    const canvas = drawPage({
      topic, date, page: p + 1, pageCount, total: items.length,
      items: items.slice(p * PER_PAGE, (p + 1) * PER_PAGE),
      images: images.slice(p * PER_PAGE, (p + 1) * PER_PAGE),
    });
    if (p > 0) pdf.addPage('a4', 'landscape');
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 297, 210);
  }

  const now = new Date(); // 내 컴퓨터 시간 기준 날짜
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  // 파일 이름이 그대로 유지되도록 직접 내려받기 링크를 만들어 누릅니다.
  const url = URL.createObjectURL(pdf.output('blob'));
  const a = document.createElement('a');
  a.href = url;
  // 한글 파일 이름은 일부 브라우저에서 'download'로 바뀌어 저장되므로 영문으로 씁니다.
  a.download = `icebreak-album_${stamp}.pdf`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return { pages: pageCount, count: items.length };
}

function drawPage({ topic, date, page, pageCount, total, items, images }) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');

  // 배경
  g.fillStyle = C.bg;
  g.fillRect(0, 0, W, H);

  // 머리말: 노란 띠에 주제와 날짜
  roundRect(g, M, M - 20, W - M * 2, 120, 28);
  g.fillStyle = C.yellow;
  g.fill();
  g.fillStyle = C.ink;
  g.textBaseline = 'middle';
  g.font = `900 52px ${FONT}`;
  g.fillText(fitText(g, topic, W - M * 2 - 520), M + 36, M + 40);
  g.textAlign = 'right';
  g.font = `700 30px ${FONT}`;
  g.fillText(`${date} · ${total}장`, W - M - 36, M + 40);
  g.textAlign = 'left';

  // 그림 칸
  const top = M + 140, bottom = H - M - 30, gap = 28;
  const cw = (W - M * 2 - gap * (COLS - 1)) / COLS;
  const ch = (bottom - top - gap * (ROWS - 1)) / ROWS;
  items.forEach((d, i) => {
    const x = M + (i % COLS) * (cw + gap);
    const y = top + Math.floor(i / COLS) * (ch + gap);
    drawCard(g, x, y, cw, ch, d, images[i]);
  });

  // 쪽 번호
  g.fillStyle = C.muted;
  g.font = `600 22px ${FONT}`;
  g.textAlign = 'right';
  g.textBaseline = 'alphabetic';
  g.fillText(`${page} / ${pageCount}`, W - M, H - 30);
  g.textAlign = 'left';
  return canvas;
}

function drawCard(g, x, y, w, h, d, img) {
  // 카드 바탕
  g.save();
  g.shadowColor = 'rgba(43,33,64,.10)';
  g.shadowBlur = 16;
  g.shadowOffsetY = 6;
  roundRect(g, x, y, w, h, 22);
  g.fillStyle = '#fff';
  g.fill();
  g.restore();

  const pad = 14;
  const textH = d.message ? 120 : 56;
  const boxW = w - pad * 2, boxH = h - pad * 2 - textH;

  // 그림 (비율 유지)
  g.save();
  roundRect(g, x + pad, y + pad, boxW, boxH, 14);
  g.clip();
  g.fillStyle = '#fff';
  g.fillRect(x + pad, y + pad, boxW, boxH);
  if (img) {
    const k = Math.min(boxW / img.width, boxH / img.height);
    const iw = img.width * k, ih = img.height * k;
    g.drawImage(img, x + pad + (boxW - iw) / 2, y + pad + (boxH - ih) / 2, iw, ih);
  }
  g.restore();
  roundRect(g, x + pad, y + pad, boxW, boxH, 14);
  g.strokeStyle = C.line;
  g.lineWidth = 2;
  g.stroke();

  // 글 (최대 두 줄)과 닉네임
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  let ty = y + pad + boxH + 36;
  if (d.message) {
    g.fillStyle = C.ink;
    g.font = `600 22px ${FONT}`;
    for (const line of wrap(g, d.message, boxW, 2)) {
      g.fillText(line, x + w / 2, ty);
      ty += 30;
    }
    ty += 10;
  }
  g.fillStyle = C.ink;
  g.font = `800 28px ${FONT}`;
  g.fillText(fitText(g, d.nickname, boxW), x + w / 2, Math.min(ty + 4, y + h - 18));
  g.textAlign = 'left';
}

/* ---------- 도우미 ---------- */
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
// 글자 단위로 줄바꿈 (한글은 띄어쓰기가 없어도 나눌 수 있게), 넘치면 … 처리
function wrap(g, text, maxW, maxLines) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const ch of para) {
      if (g.measureText(line + ch).width > maxW && line) {
        lines.push(line);
        line = ch.trimStart();
      } else line += ch;
    }
    lines.push(line);
  }
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = fitText(g, lines[maxLines - 1] + '…', maxW);
  }
  return lines;
}
function fitText(g, text, maxW) {
  let t = String(text);
  if (g.measureText(t).width <= maxW) return t;
  while (t.length > 1 && g.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}
