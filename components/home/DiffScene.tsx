import { useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import Image from 'next/image';
import { SAMPLE_CHANGES, splitMessage } from './data';
import { SCENE_FILES, type DiffKind } from './scene-diff';
import styles from './home.module.css';

const { subject, body } = splitMessage(SAMPLE_CHANGES[0].messages[0]);
const MESSAGE = [subject, ...body.split('\n')];
const CHANGED = SCENE_FILES.flatMap((f) => f.lines).filter((l) => l.kind !== 'same' && l.text.trim()).length;

// The logo, in the units of favicon.svg.
const LOGO = 256;
const BODY =
  'M256 141.357C256 211.349 198.692 241.374 128 241.374C57.3076 241.374 0 211.349 0 141.357C0 71.3653 57.3076 14.6255 128 14.6255C198.692 14.6255 256 71.3653 256 141.357Z';
const BARS = [
  { y: 101.067, w: 78.7692 },
  { y: 129.844, w: 128.886 },
  { y: 158.616, w: 78.7692 },
  { y: 187.392, w: 128.886 },
] as const;
const BAR_X = 59.2246;
const BAR_H = 19.0771;

type RGB = readonly [number, number, number];
const TEXT: Record<DiffKind, string> = { add: '#a4efb0', remove: '#ffaba3', same: '#80848d' };
const BLOCK: Record<DiffKind, RGB> = { add: [61, 220, 91], remove: [255, 83, 71], same: [62, 65, 72] };
const IN_LOGO: Record<DiffKind, RGB> = { add: [0, 250, 21], remove: [255, 5, 0], same: [62, 65, 72] };
const TINT: Record<DiffKind, string> = { add: 'rgb(61 220 91 / 0.13)', remove: 'rgb(255 83 71 / 0.14)', same: '' };

const BLOCK_CSS = { add: 'rgb(61 220 91)', remove: 'rgb(255 83 71)', same: 'rgb(62 65 72)' } as const;

/** Share of the scroll distance used by the action. The finished message holds for the rest. */
const ACTION = 0.88;
const INTRO_MS = 1500;
const LENS = 150;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const share = (p: number, start: number, length: number) => clamp((p - start) / length);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const overshoot = (t: number) => (t <= 0 ? 0 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
const rgb = (a: RGB, b: RGB, t: number) =>
  `rgb(${Math.round(mix(a[0], b[0], t))} ${Math.round(mix(a[1], b[1], t))} ${Math.round(mix(a[2], b[2], t))})`;

type Word = { text: string; x: number; w: number; merged: number };
type Line = {
  kind: DiffKind;
  x: number;
  y: number;
  /** Width once its words have closed up. */
  w: number;
  /** 0 to 1 from the top left of the wall to the bottom right. */
  order: number;
  words: Word[];
  /** Which bar of the logo it ends up in, and its place there. */
  bar: number;
  from: number;
  to: number;
};
type Pose = { cx: number; cy: number; size: number };
type Layout = {
  w: number;
  h: number;
  font: string;
  size: number;
  char: number;
  row: number;
  column: number;
  labels: { text: string; x: number; y: number }[];
  lines: Line[];
  start: Pose;
  end: Pose;
};

const buildLayout = (w: number, h: number, family: string, ctx: CanvasRenderingContext2D, end: Pose): Layout => {
  const wide = w >= 900;
  const size = wide ? Math.min(18, Math.max(12.5, w * 0.0098)) : 12.5;
  const font = `500 ${size}px ${family}`;
  ctx.font = font;
  const char = ctx.measureText('M').width;
  const column = char * 54.5;
  const longest = Math.max(...SCENE_FILES.map((f) => f.lines.length));
  const row = Math.min(size * 2.3, Math.max(size * 1.75, (h - 40) / (longest + 1)));
  const left = Math.max(wide ? 24 : 16, (w - column * SCENE_FILES.length) / 2);

  const lines: Line[] = [];
  const labels = SCENE_FILES.map((f, col) => ({ text: f.name, x: left + col * column + char * 2, y: row * 0.6 }));
  SCENE_FILES.forEach((f, col) => {
    f.lines.forEach((line, i) => {
      let merged = 0;
      const words = Array.from(line.text.matchAll(/\S+/g)).map((match) => {
        const word = { text: match[0], x: (match.index + 2) * char, w: match[0].length * char, merged };
        merged += word.w;
        return word;
      });
      lines.push({
        kind: line.kind,
        x: left + col * column,
        y: row * (i + 1.7),
        w: merged,
        order: (i / longest) * 0.6 + (col / SCENE_FILES.length) * 0.4,
        words,
        bar: -1,
        from: 0,
        to: 1,
      });
    });
  });

  // First half of the removed lines to the first red bar, the rest to the second. Same for green.
  for (const [kind, bars] of [['remove', [0, 2]], ['add', [1, 3]]] as const) {
    const members = lines.filter((line) => line.kind === kind && line.w > 0).sort((a, b) => a.order - b.order);
    const half = Math.ceil(members.length / 2);
    bars.forEach((bar, n) => {
      const group = n === 0 ? members.slice(0, half) : members.slice(half);
      group.forEach((line, i) => {
        line.bar = bar;
        line.from = i / group.length;
        line.to = (i + 1) / group.length;
      });
    });
  }

  return {
    w,
    h,
    font,
    size,
    char,
    row,
    column,
    labels,
    lines,
    start: { cx: w / 2, cy: h / 2, size: Math.min(h * 0.68, w * 0.74, 640) },
    end,
  };
};

type Frame = { p: number; intro: number; lens: number; lensX: number; lensY: number };

const drawScene = (ctx: CanvasRenderingContext2D, layout: Layout, frame: Frame, shapes: { body: Path2D }) => {
  const { w, h, row, column, lines, labels } = layout;
  const { p } = frame;
  ctx.clearRect(0, 0, w, h);
  ctx.font = layout.font;
  ctx.textBaseline = 'middle';

  const move = easeInOut(share(p, 0.74, 0.13));
  const pose = {
    cx: mix(layout.start.cx, layout.end.cx, move),
    cy: mix(layout.start.cy, layout.end.cy, move),
    size: mix(layout.start.size, layout.end.size, move),
  };
  const unit = pose.size / LOGO;
  const originX = pose.cx - pose.size / 2;
  const originY = pose.cy - pose.size / 2;

  // The wall: file names and the lines that didn't change.
  const labelAlpha = easeOut(share(frame.intro, 0, 0.4)) * (1 - share(p, 0.1, 0.1));
  if (labelAlpha > 0) {
    ctx.globalAlpha = labelAlpha;
    ctx.fillStyle = '#f2f2ee';
    for (const label of labels) ctx.fillText(label.text, label.x, label.y);
    ctx.globalAlpha = 1;
  }

  const block = row * 0.5;
  const drawLine = (line: Line) => {
    const { kind, order } = line;
    const appear = easeOut(share(frame.intro, order * 0.5, 0.25));
    if (appear === 0) return;
    const settle = share(frame.intro, 0.25 + order * 0.5, 0.25);
    const leave = kind === 'same' || line.bar < 0 ? share(p, 0.2 + order * 0.1, 0.1) : 0;
    if (leave === 1) return;
    const scrolled = share(p, 0.05 + order * 0.13, 0.06);
    const merge = easeInOut(share(p, 0.2 + order * 0.08, 0.08));
    const middle = line.y;

    if (TINT[kind] && scrolled < 1) {
      ctx.globalAlpha = 1 - scrolled;
      ctx.fillStyle = TINT[kind];
      ctx.fillRect(line.x, middle - row / 2, (column - layout.char * 1.5) * appear, row);
      ctx.fillStyle = TEXT[kind];
      ctx.fillText(kind === 'add' ? '+' : '-', line.x + layout.char * 0.5, middle);
      ctx.globalAlpha = 1;
    }
    if (line.w === 0) return;

    if (merge < 1) {
      for (const word of line.words) {
        const x = line.x + mix(word.x, line.words[0].x + word.merged, merge);
        let solid = Math.max(scrolled, 1 - settle);
        if (frame.lens > 0) {
          const d = Math.hypot(Math.max(x - frame.lensX, 0, frame.lensX - x - word.w), middle - frame.lensY);
          const near = clamp((1 - d / LENS) * 1.8);
          solid = Math.max(solid, near * near * (3 - 2 * near) * frame.lens);
        }
        if (solid < 1) {
          ctx.globalAlpha = (1 - solid) * (1 - leave);
          ctx.fillStyle = TEXT[kind];
          ctx.fillText(word.text, x, middle);
        }
        if (solid > 0) {
          const tall = block * (0.4 + 0.6 * solid);
          ctx.globalAlpha = solid * (1 - leave);
          ctx.fillStyle = BLOCK_CSS[kind];
          // A hair wider while closing up, so no seams show between words.
          ctx.fillRect(x, middle - tall / 2, word.w * appear + (merge > 0.9 ? 0.6 : 0), tall);
        }
      }
      ctx.globalAlpha = 1;
      return;
    }

    const t = share(p, 0.29 + line.from * 0.2, 0.19);
    if (t === 1) return;
    const travel = easeInOut(t);
    const slot = BARS[line.bar];
    if (!slot) return;
    const targetW = slot.w * (line.to - line.from) * unit;
    const targetH = BAR_H * unit;
    const targetX = originX + (BAR_X + slot.w * line.from) * unit;
    const targetY = originY + slot.y * unit;
    const startX = line.x + line.words[0].x;
    const width = mix(line.w, targetW, travel);
    const height = mix(block, targetH, travel);
    const x = mix(startX + line.w / 2, targetX + targetW / 2, travel) - width / 2;
    const y = mix(middle, targetY + targetH / 2, easeInOut(clamp(t * 1.12))) - height / 2;
    ctx.fillStyle = rgb(BLOCK[kind], IN_LOGO[kind], travel);
    ctx.fillRect(x, y, width, height);
  };

  for (const line of lines) if (line.bar < 0) drawLine(line);

  // The logo grows around the bars, back to front.
  const feet = overshoot(share(p, 0.66, 0.09));
  const skin = overshoot(share(p, 0.6, 0.12));
  const screen = easeOut(share(p, 0.42, 0.12));
  const eyes = overshoot(share(p, 0.68, 0.07));
  ctx.save();
  ctx.translate(originX, originY);
  ctx.scale(unit, unit);
  if (feet > 0) {
    ctx.fillStyle = '#F2C94C';
    for (const [x, y, turn] of [[54.81, 230.49, 1.2486], [195.87, 232.97, -1.2486]] as const) {
      ctx.beginPath();
      ctx.ellipse(mix(128, x, feet), mix(200, y, feet), 19.69, 24.62, turn, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (skin > 0) {
    ctx.save();
    ctx.translate(128, 155);
    ctx.scale(skin, skin);
    ctx.translate(-128, -155);
    const gradient = ctx.createLinearGradient(0, 14.6, 0, 241.4);
    gradient.addColorStop(0, '#F2E607');
    gradient.addColorStop(1, '#D79535');
    ctx.fillStyle = gradient;
    ctx.fill(shapes.body);
    ctx.restore();
  }
  if (screen > 0) {
    const sw = 161.85 * mix(0.9, 1, screen);
    const sh = 126.84 * mix(0.9, 1, screen);
    ctx.globalAlpha = screen;
    ctx.fillStyle = '#333333';
    ctx.beginPath();
    ctx.roundRect(128 - sw / 2, 155.32 - sh / 2, sw, sh, 5.9);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (eyes > 0) {
    ctx.fillStyle = '#F2F2F2';
    for (const x of [71.74, 178.76]) {
      ctx.beginPath();
      ctx.ellipse(x, 62.3, 16.92 * eyes, 22.03 * eyes, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Lines land in order, so what has landed is one solid bar without seams.
  BARS.forEach((slot, bar) => {
    let landed = 0;
    for (const line of lines) {
      if (line.bar === bar && share(p, 0.29 + line.from * 0.2, 0.19) === 1) landed = Math.max(landed, line.to);
    }
    if (landed === 0) return;
    ctx.fillStyle = bar % 2 ? 'rgb(0 250 21)' : 'rgb(255 5 0)';
    ctx.fillRect(originX + BAR_X * unit, originY + slot.y * unit, slot.w * landed * unit, BAR_H * unit);
  });
  for (const line of lines) if (line.bar >= 0) drawLine(line);
};

/**
 * Where the logo comes from. The staged diff fills the stage as real code.
 * Scrolling turns its words into blocks, packs them into the logo's four bars,
 * builds the logo around them, and unfolds the bars into the four lines of the
 * commit message. Pointing at the code turns the words nearby into blocks.
 *
 * Without JavaScript or with reduced motion the CSS shows the last frame.
 */
export const DiffScene = () => {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const lines = useRef<(HTMLLIElement | null)[]>([]);
  const wake = useRef<() => void>(() => {});
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: track, offset: ['start 35%', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.3, restDelta: 0.0003 });
  useMotionValueEvent(progress, 'change', () => wake.current());

  useEffect(() => {
    const root = stage.current;
    const surface = canvas.current;
    const ctx = surface?.getContext('2d');
    if (reduceMotion || !root || !surface || !ctx) return;

    const shapes = { body: new Path2D(BODY) };
    const pointer = { x: 0, y: 0, inside: false };
    const frame: Frame = { p: 0, intro: 0, lens: 0, lensX: 0, lensY: 0 };
    let layout: Layout | null = null;
    let began = 0;
    let request = 0;

    const tick = (now: number) => {
      request = 0;
      if (!layout) return;
      began ||= now;
      frame.p = clamp(progress.get() / ACTION);
      // Someone who lands mid-page or scrolls at once skips the intro.
      frame.intro = frame.p > 0.04 ? 1 : clamp((now - began) / INTRO_MS);
      if (frame.intro === 1) began = -INTRO_MS;

      const aim = pointer.inside && frame.p < 0.2 ? 1 : 0;
      frame.lens = Math.abs(aim - frame.lens) < 0.01 ? aim : mix(frame.lens, aim, 0.14);
      frame.lensX = mix(frame.lensX, pointer.x, 0.22);
      frame.lensY = mix(frame.lensY, pointer.y, 0.22);
      const following = frame.lens > 0 && Math.hypot(pointer.x - frame.lensX, pointer.y - frame.lensY) > 0.5;

      drawScene(ctx, layout, frame, shapes);
      lines.current.forEach((el, i) => {
        if (!el) return;
        const t = share(frame.p, 0.79 + i * 0.035, 0.1);
        el.style.setProperty('--text', t >= 0.5 ? '1' : '0');
        el.style.setProperty('--wipe', String(t < 0.5 ? easeOut(t * 2) : 1 - easeInOut(t * 2 - 1)));
        el.style.setProperty('--side', t < 0.5 ? 'left' : 'right');
      });
      if (caption.current) caption.current.style.opacity = String(share(frame.p, 0.95, 0.05));

      if (frame.intro < 1 || following || frame.lens !== aim) wake.current();
    };
    wake.current = () => {
      if (!request) request = requestAnimationFrame(tick);
    };

    const measure = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.round(w * ratio);
      surface.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const box = slot.current?.getBoundingClientRect();
      const base = root.getBoundingClientRect();
      const end = box
        ? { cx: box.left - base.left + box.width / 2, cy: box.top - base.top + box.height / 2, size: box.width }
        : { cx: w / 2, cy: h / 2, size: 300 };
      layout = buildLayout(w, h, getComputedStyle(surface).fontFamily, ctx, end);
      wake.current();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const base = root.getBoundingClientRect();
      pointer.x = event.clientX - base.left;
      pointer.y = event.clientY - base.top;
      if (!pointer.inside && frame.lens < 0.05) {
        frame.lensX = pointer.x;
        frame.lensY = pointer.y;
      }
      pointer.inside = true;
      wake.current();
    };
    const onLeave = () => {
      pointer.inside = false;
      wake.current();
    };

    const observer = new ResizeObserver(measure);
    let stopped = false;
    // Canvas text falls back silently, so wait for the code font.
    document.fonts.load(`500 14px ${getComputedStyle(surface).fontFamily}`).finally(() => {
      if (!stopped) observer.observe(root);
    });
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    return () => {
      stopped = true;
      observer.disconnect();
      cancelAnimationFrame(request);
      wake.current = () => {};
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, [reduceMotion, progress]);

  return (
    <div ref={track} className={styles.track} data-scene="track">
      <noscript>
        <style>{`[data-scene=track],[data-scene=stage]{height:auto!important;position:static!important}[data-scene=canvas]{display:none!important}[data-scene=logo]{visibility:visible!important}[data-scene=line]{--text:1!important;--wipe:0!important}[data-scene=caption]{opacity:1!important}`}</style>
      </noscript>
      <p className="sr-only">
        An animation of a sample change: a staged diff of {SCENE_FILES.length} files packs itself into the four
        bars of the AICommit logo, which unfold into the commit message “{subject}”.
      </p>
      <div ref={stage} className={styles.stage} data-scene="stage" aria-hidden="true">
        <canvas ref={canvas} className={styles.wall} data-scene="canvas" />
        <div className={styles.finale}>
          <div ref={slot} className={styles.finaleLogo} data-scene="logo">
            <Image src="/favicon.svg" alt="" width={420} height={420} unoptimized />
          </div>
          <div>
            <ul className={styles.message}>
              {MESSAGE.map((line, i) => (
                <li
                  key={line}
                  ref={(el) => {
                    lines.current[i] = el;
                  }}
                  className={styles.messageLine}
                  data-kind={i % 2 ? 'add' : 'remove'}
                  data-subject={i === 0 || undefined}
                  data-scene="line"
                >
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <p ref={caption} className={styles.sceneCaption} data-scene="caption">
              {SCENE_FILES.length} files and {CHANGED} changed lines, one message for you to review
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
