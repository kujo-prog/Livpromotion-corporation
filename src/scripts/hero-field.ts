// ヒーローの「観察点」キャンバス。
// 散らばった灰色の点（観察）の中を赤い点が進み、通った点が線で結ばれて右上がりの曲線になる。
// ＝ 観察から法則を見つけ、確かめる、という研究の動きを表す。

interface Pt { x: number; y: number; bx: number; by: number; r: number; phase: number }
interface Key { x: number; y: number; hit: number } // hit: 通過した時刻（未通過は -1）

const RED = '#e50012';
const INK = '#17181a';
const DOT = '#b9bbbe';

export function initHeroField(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let pts: Pt[] = [];
  let keys: Key[] = [];
  let start = performance.now();
  let visible = true;
  let raf = 0;
  const pointer = { x: -9999, y: -9999 };

  const TRAVEL = 6800; // 赤い点が曲線を進む時間
  const HOLD = 3600; // 完成した曲線を見せる時間
  const FADE = 1200;

  // 曲線が通る領域：デスクトップは右側、モバイルは下側
  const area = () =>
    w >= 829
      ? { x0: w * 0.46, x1: w * 0.95, y0: h * 0.8, y1: h * 0.2 }
      : { x0: w * 0.08, x1: w * 0.92, y0: h * 0.94, y1: h * 0.62 };

  // なだらかな成長曲線（S字）
  const curve = (t: number) => {
    const a = area();
    const s = 1 / (1 + Math.exp(-7 * (t - 0.52)));
    const s0 = 1 / (1 + Math.exp(7 * 0.52));
    const s1 = 1 / (1 + Math.exp(-7 * 0.48));
    const n = (s - s0) / (s1 - s0);
    return { x: a.x0 + (a.x1 - a.x0) * t, y: a.y0 + (a.y1 - a.y0) * n };
  };

  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  function build() {
    const count = Math.round(Math.min(170, Math.max(60, (w * h) / 9000)));
    pts = Array.from({ length: count }, () => {
      const x = rnd() * w;
      const y = rnd() * h;
      return { x, y, bx: x, by: y, r: 1 + rnd() * 1.4, phase: rnd() * Math.PI * 2 };
    });
    const n = w >= 829 ? 9 : 6;
    keys = Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      const c = curve(t);
      // 観察には誤差がある。点は曲線から少しずれる
      return { x: c.x + (rnd() - 0.5) * 18, y: c.y + (rnd() - 0.5) * 26, hit: -1 };
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 7;
    build();
    start = performance.now();
  }

  function frame(now: number) {
    raf = 0;
    if (!visible) return;
    const el = now - start;
    const cycle = TRAVEL + HOLD + FADE;
    if (el > cycle) {
      start = now;
      keys.forEach((k) => (k.hit = -1));
      seed = Math.floor(now) % 100000 || 7;
      build();
    }
    const t = Math.min(1, el / TRAVEL);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const fade = el > TRAVEL + HOLD ? 1 - (el - TRAVEL - HOLD) / FADE : 1;
    const head = curve(eased);

    ctx!.clearRect(0, 0, w, h);

    // 灰色の観察点（ゆっくり漂い、ポインタを避ける）
    for (const p of pts) {
      const dx = p.bx - pointer.x;
      const dy = p.by - pointer.y;
      const d = Math.hypot(dx, dy);
      const push = d < 130 ? (1 - d / 130) * 22 : 0;
      const tx = p.bx + Math.cos(now / 2600 + p.phase) * 5 + (d ? (dx / d) * push : 0);
      const ty = p.by + Math.sin(now / 3100 + p.phase) * 5 + (d ? (dy / d) * push : 0);
      p.x += (tx - p.x) * 0.08;
      p.y += (ty - p.y) * 0.08;
      // 赤い点の近くにある観察は、細い線でつながる（いま観ている）
      const hd = Math.hypot(p.x - head.x, p.y - head.y);
      if (t < 1 && hd < 110) {
        ctx!.strokeStyle = `rgba(23,24,26,${0.22 * (1 - hd / 110)})`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(head.x, head.y);
        ctx!.lineTo(p.x, p.y);
        ctx!.stroke();
      }
      ctx!.fillStyle = DOT;
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx!.fill();
    }

    // 見つかった曲線
    ctx!.globalAlpha = Math.max(0, fade);
    ctx!.strokeStyle = INK;
    ctx!.lineWidth = 1.25;
    ctx!.beginPath();
    const steps = 80;
    for (let i = 0; i <= steps * eased; i++) {
      const c = curve(i / steps);
      if (i === 0) ctx!.moveTo(c.x, c.y);
      else ctx!.lineTo(c.x, c.y);
    }
    ctx!.lineTo(head.x, head.y);
    ctx!.stroke();

    // 確かめられた観察点
    ctx!.font = '500 10.5px "IBM Plex Mono", monospace';
    keys.forEach((k, i) => {
      if (k.hit < 0 && head.x >= k.x) k.hit = now;
      if (k.hit < 0) {
        ctx!.strokeStyle = '#a4a6aa';
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.arc(k.x, k.y, 3.5, 0, Math.PI * 2);
        ctx!.stroke();
        return;
      }
      const age = (now - k.hit) / 900;
      if (age < 1) {
        ctx!.strokeStyle = `rgba(229,0,18,${0.7 * (1 - age)})`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.arc(k.x, k.y, 4 + age * 22, 0, Math.PI * 2);
        ctx!.stroke();
      }
      ctx!.fillStyle = INK;
      ctx!.beginPath();
      ctx!.arc(k.x, k.y, 3.5, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.fillStyle = `rgba(111,114,119,${Math.min(1, age * 2)})`;
      ctx!.fillText(`OBS.${String(i + 1).padStart(2, '0')}`, k.x + 10, k.y + 18);
    });

    // 赤い点（一つの観察）
    ctx!.fillStyle = RED;
    ctx!.beginPath();
    ctx!.arc(head.x, head.y, 7, 0, Math.PI * 2);
    ctx!.fill();
    if (t >= 1) {
      const pulse = ((now / 1400) % 1 + 1) % 1;
      ctx!.strokeStyle = `rgba(229,0,18,${0.5 * (1 - pulse)})`;
      ctx!.beginPath();
      ctx!.arc(head.x, head.y, 7 + pulse * 26, 0, Math.PI * 2);
      ctx!.stroke();
    }
    ctx!.globalAlpha = 1;

    raf = requestAnimationFrame(frame);
  }

  const kick = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };

  new ResizeObserver(() => {
    resize();
    kick();
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    kick();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    kick();
  });
  window.addEventListener(
    'pointermove',
    (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    },
    { passive: true },
  );
}
