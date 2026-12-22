// サイト共通の動き。設計は docs/デザイン.md 第6章。
// JS が無効／動きを減らす設定のときは、何もせず最終状態を表示する。
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initHeroField } from './hero-field';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = window.matchMedia('(min-width: 829px)');
const $ = <T extends Element>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));

/* ── ヘッダー・メニュー ── */
const header = $<HTMLElement>('[data-header]');
const menuBtn = $<HTMLButtonElement>('[data-menu-btn]');
const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

let lenis: Lenis | undefined;
const setMenu = (open: boolean) => {
  document.documentElement.classList.toggle('menu-open', open);
  menuBtn?.setAttribute('aria-expanded', String(open));
  if (open) lenis?.stop();
  else lenis?.start();
};
menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
$$<HTMLAnchorElement>('.header__nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
window.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

if (!reduced) {
  /* ── 慣性スクロール ── */
  lenis = new Lenis({ duration: 1.1, anchors: { offset: -80 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ── 共通：下から現れる／罫線が伸びる ── */
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
  });
  ScrollTrigger.batch('[data-line]', {
    start: 'top 92%',
    once: true,
    onEnter: (els) => gsap.to(els, { scaleX: 1, duration: 1.2, ease: 'power3.inOut', stagger: 0.06 }),
  });

  /* ── スクロール進捗 ── */
  const dot = $<HTMLElement>('.progress__dot');
  if (dot) {
    gsap.to(dot, {
      y: 120,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
  }

  initHero();
  initManifesto();
  initCycle();
  initTyper();
  initMarquee();
} else {
  initCycleStatic();
  initTyperStatic();
}

/* ── ヒーロー：見出しが1文字ずつ現れる＋観察点のキャンバス ── */
function initHero() {
  const hero = $<HTMLElement>('[data-hero]');
  if (!hero) return;
  const canvas = $<HTMLCanvasElement>('canvas', hero);
  if (canvas) initHeroField(canvas);

  const title = $<HTMLElement>('[data-hero-title]', hero);
  const rest = $$<HTMLElement>('[data-hero-in]', hero);
  gsap.set(rest, { opacity: 0, y: 20 });
  const run = () => {
    if (title) {
      const split = SplitText.create(title, { type: 'lines,chars', mask: 'lines', aria: 'auto' });
      gsap.set(title, { visibility: 'visible' });
      gsap.from(split.chars, { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: 0.045, delay: 0.15 });
    }
    gsap.to(rest, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.12, delay: 0.9 });
  };
  // 和文フォントが届いてから分割する（行の計算がずれないように）
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(run);
}

/* ── マニフェスト：読む位置に合わせて文が濃くなる ── */
function initManifesto() {
  const wrap = $<HTMLElement>('[data-fill]');
  if (!wrap) return;
  const parts = $$<HTMLElement>('[data-fill-part]', wrap);
  gsap.set(parts, { opacity: 0.16 });
  gsap.to(parts, {
    opacity: 1,
    ease: 'none',
    stagger: 0.5,
    scrollTrigger: { trigger: wrap, start: 'top 78%', end: 'bottom 55%', scrub: 0.4 },
  });
}

/* ── 研究サイクル：赤い点が円周を巡る ── */
function cycleParts() {
  const section = $<HTMLElement>('[data-cycle]');
  if (!section) return null;
  return {
    section,
    orbit: $<SVGGElement>('[data-cycle-orbit]', section)!,
    arc: $<SVGCircleElement>('[data-cycle-arc]', section)!,
    nodes: $$<SVGGElement>('[data-cycle-node]', section),
    steps: $$<HTMLElement>('[data-cycle-step]', section),
    no: $<HTMLElement>('[data-cycle-no]', section)!,
    name: $<HTMLElement>('[data-cycle-name]', section)!,
  };
}

function initCycle() {
  const p = cycleParts();
  if (!p) return;
  const total = p.steps.length;
  const len = p.arc.getTotalLength();
  p.arc.style.strokeDasharray = `${len}`;
  let current = -1;
  const setActive = (i: number) => {
    if (i === current) return;
    current = i;
    p.steps.forEach((el, k) => el.classList.toggle('is-active', k === i));
    p.nodes.forEach((el, k) => {
      el.classList.toggle('is-active', k === i);
      el.classList.toggle('is-done', k < i);
    });
    p.no.textContent = String(i + 1).padStart(2, '0');
    p.name.textContent = p.steps[i]?.dataset.title ?? '';
    gsap.fromTo([p.no, p.name], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', overwrite: true });
  };
  const render = (progress: number) => {
    const angle = progress * 360 * ((total - 1) / total);
    gsap.set(p.orbit, { rotation: angle, svgOrigin: '260 260' });
    p.arc.style.strokeDashoffset = `${len * (1 - angle / 360)}`;
    setActive(Math.min(total - 1, Math.round(progress * (total - 1))));
  };
  render(0);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 829px)', () => {
    p.section.classList.add('is-pinned');
    const st = ScrollTrigger.create({
      trigger: p.section.querySelector('[data-cycle-stage]'),
      start: 'top top',
      end: () => `+=${window.innerHeight * 3.2}`,
      pin: true,
      scrub: 0.5,
      onUpdate: (self) => render(self.progress),
    });
    // 工程名をクリックすると、その位置までスクロールする
    const handlers = p.steps.map((el, i) => {
      const h = () => {
        const y = st.start + ((st.end - st.start) * i) / (total - 1);
        if (lenis) lenis.scrollTo(y);
        else window.scrollTo({ top: y });
      };
      el.addEventListener('click', h);
      return h;
    });
    return () => {
      p.section.classList.remove('is-pinned');
      p.steps.forEach((el, i) => el.removeEventListener('click', handlers[i]));
    };
  });
  mm.add('(max-width: 828px)', () => {
    const list = p.section.querySelector('[data-cycle-list]');
    const st = ScrollTrigger.create({
      trigger: list,
      start: 'top 62%',
      end: 'bottom 62%',
      scrub: 0.4,
      onUpdate: (self) => render(self.progress),
    });
    return () => st.kill();
  });
}

function initCycleStatic() {
  const p = cycleParts();
  if (!p) return;
  p.steps.forEach((el) => el.classList.add('is-active'));
  p.nodes.forEach((el) => el.classList.add('is-done'));
}

/* ── 問い：タイプ入力のように1つずつ現れる ── */
function typerParts() {
  const box = $<HTMLElement>('[data-typer]');
  if (!box) return null;
  const out = $<HTMLElement>('[data-typer-out]', box)!;
  const questions: string[] = JSON.parse(box.dataset.questions ?? '[]');
  return { box, out, questions };
}

function initTyper() {
  const p = typerParts();
  if (!p || !p.questions.length) return;
  let qi = 0;
  let timer = 0;
  let running = false;
  const type = () => {
    const q = p.questions[qi % p.questions.length];
    let i = 0;
    p.out.textContent = '';
    const step = () => {
      if (!running) return;
      p.out.textContent = q.slice(0, ++i);
      if (i < q.length) timer = window.setTimeout(step, 55 + Math.random() * 45);
      else
        timer = window.setTimeout(() => {
          qi++;
          type();
        }, 2400);
    };
    step();
  };
  ScrollTrigger.create({
    trigger: p.box,
    start: 'top 85%',
    end: 'bottom 10%',
    onToggle: (self) => {
      running = self.isActive;
      window.clearTimeout(timer);
      if (running) type();
    },
  });
}

function initTyperStatic() {
  const p = typerParts();
  if (p && p.questions.length) p.out.textContent = p.questions[0];
}

/* ── マーキー：スクロール速度で加減速 ── */
function initMarquee() {
  const track = $<HTMLElement>('[data-marquee]');
  if (!track) return;
  const tween = gsap.to(track, { xPercent: -50, ease: 'none', duration: 36, repeat: -1 });
  ScrollTrigger.create({
    trigger: track,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      const v = Math.min(4, Math.abs(self.getVelocity()) / 400);
      gsap.to(tween, { timeScale: 1 + v, duration: 0.3, overwrite: true });
      gsap.to(tween, { timeScale: 1, duration: 1.2, delay: 0.3 });
    },
    onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
  });
}

void desktop;
