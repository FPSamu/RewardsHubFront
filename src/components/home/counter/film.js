/**
 * Película del mostrador: cuadros ya renderizados en Blender que se dibujan
 * según el scroll. Los cuadros viven en public/counter/v2/{wide,tall}/NNN.webp.
 * Si se vuelven a renderizar, súbelos a otra carpeta (v3), porque se guardan en caché un año.
 */
import { FRAMES, SPOTS } from './frames';

/** Celular en vertical. La misma condición está en CounterOpening.css. */
export const TALL = '(max-width: 599px) and (max-aspect-ratio: 8/10)';

const BASE = '/counter/v2';
const LAST = FRAMES[FRAMES.length - 1];

export const frameUrl = (shape, frame) => `${BASE}/${shape}/${String(frame).padStart(3, '0')}.webp`;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/**
 * Scroll (0..1) a momento de la película (0..1). Se detiene en el escaneo y en
 * la noche para que dé tiempo de leer.
 */
const KEYS = [
  [0, 0],
  [0.05, 0],
  [0.29, 0.36],
  [0.46, 0.5],
  [0.6, 0.665],
  [0.71, 0.69],
  [0.9, 1],
  [1, 1],
];

/** Curva monótona (Fritsch-Carlson): pasa por KEYS sin cambios bruscos de velocidad. */
const TANGENTS = (() => {
  const slope = KEYS.slice(1).map(([x, y], i) => (y - KEYS[i][1]) / (x - KEYS[i][0]));
  return KEYS.map((_, i) => {
    const a = slope[i - 1];
    const b = slope[i];
    return !a || !b ? 0 : (2 * a * b) / (a + b);
  });
})();

export function filmAt(progress) {
  const p = clamp(progress);
  const i = Math.min(
    KEYS.length - 2,
    KEYS.findIndex(([x], k) => k < KEYS.length - 1 && p <= KEYS[k + 1][0] && p >= x),
  );
  const [x0, y0] = KEYS[i];
  const [x1, y1] = KEYS[i + 1];
  const h = x1 - x0;
  const t = (p - x0) / h;
  return (
    y0 * (1 + 2 * t) * (1 - t) ** 2 +
    TANGENTS[i] * h * t * (1 - t) ** 2 +
    y1 * t * t * (3 - 2 * t) +
    TANGENTS[i + 1] * h * t * t * (t - 1)
  );
}

/** Índice (dentro de FRAMES) del último cuadro en o antes de `f`. */
function indexBefore(f) {
  let lo = 0;
  let hi = FRAMES.length - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (FRAMES[m] <= f) lo = m;
    else hi = m - 1;
  }
  return lo;
}

/**
 * Descarga de grueso a fino y descomprime solo lo que está cerca de lo que se
 * ve: así el scroll no espera a la descompresión y la memoria no crece.
 */
class Reel {
  static KEEP = 8; // uno de cada 8 se queda listo siempre, por si el scroll da un salto
  static AHEAD = 10;

  constructor(shape, { stills, onFrame }) {
    this.shape = shape;
    this.onFrame = onFrame;
    this.blobs = new Map();
    this.bitmaps = new Map();
    this.decoding = new Set();
    this.center = 0;
    this.abort = new AbortController();
    const order = [];
    if (stills) order.push(...stills.map(indexBefore));
    // Con el ahorro de datos activo se baja solo uno de cada 4 cuadros
    else for (const step of navigator.connection?.saveData ? [Reel.KEEP, 4] : [Reel.KEEP, 4, 2, 1]) FRAMES.forEach((_, i) => i % step === 0 && order.push(i));
    this.queue = [...new Set(order)];
    this.coarse = stills ? this.queue.length : Math.ceil(FRAMES.length / Reel.KEEP);
    this.taken = 0;
    this.paused = !stills;
    this.workers = 0;
    this.pump();
  }

  /** Mientras no haya scroll solo baja la primera pasada; el resto llega al empezar a bajar. */
  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.pump();
  }

  pump() {
    while (this.workers < 6 && this.taken < (this.paused ? this.coarse : this.queue.length)) {
      const i = this.queue[this.taken++];
      this.workers++;
      this.fetchFrame(i).finally(() => {
        this.workers--;
        if (!this.abort.signal.aborted) this.pump();
      });
    }
  }

  async fetchFrame(i) {
    try {
      const res = await fetch(frameUrl(this.shape, FRAMES[i]), { signal: this.abort.signal });
      if (!res.ok) return;
      this.blobs.set(i, await res.blob());
      this.decodeNear();
    } catch {
      // Sin este cuadro se usa el más cercano
    }
  }

  wanted(i) {
    return i % Reel.KEEP === 0 || Math.abs(i - this.center) <= Reel.AHEAD;
  }

  decodeNear() {
    const near = [...this.blobs.keys()]
      .filter((i) => this.wanted(i) && !this.bitmaps.has(i) && !this.decoding.has(i))
      .sort((a, b) => Math.abs(a - this.center) - Math.abs(b - this.center));
    while (this.decoding.size < 3 && near.length) this.decode(near.shift());
  }

  async decode(i) {
    this.decoding.add(i);
    try {
      const bitmap = await createImageBitmap(this.blobs.get(i));
      if (this.abort.signal.aborted) bitmap.close();
      else {
        this.bitmaps.set(i, bitmap);
        this.onFrame();
      }
    } catch {
      this.blobs.delete(i);
    } finally {
      this.decoding.delete(i);
      if (!this.abort.signal.aborted) this.decodeNear();
    }
  }

  moveTo(i) {
    if (i === this.center) return;
    this.center = i;
    for (const [k, bitmap] of this.bitmaps) {
      if (k % Reel.KEEP !== 0 && Math.abs(k - i) > Reel.AHEAD + 4) {
        bitmap.close();
        this.bitmaps.delete(k);
      }
    }
    this.decodeNear();
  }

  nearest(f) {
    let best = -1;
    for (const k of this.bitmaps.keys()) if (best < 0 || Math.abs(FRAMES[k] - f) < Math.abs(FRAMES[best] - f)) best = k;
    return best;
  }

  destroy() {
    this.abort.abort();
    this.bitmaps.forEach((b) => b.close());
    this.bitmaps.clear();
    this.blobs.clear();
  }
}

/**
 * Conecta el scroll de `story` con el lienzo. `onUpdate` recibe el avance ya
 * suavizado, el momento de la película y dónde queda cada celular en pantalla.
 * Devuelve una función que lo desmonta todo.
 */
export function playFilm({ story, pin, canvas, calm, stillAt, onUpdate }) {
  const ctx = canvas.getContext('2d');
  const tall = window.matchMedia(TALL);
  let reel = null;
  let raf = 0;
  let before = 0;
  let pos = null; // avance que se muestra
  let vel = 0;
  let film = 0; // cuadro que se muestra (con decimales)
  let visible = true;
  let drawn = '';
  let box = { w: 0, h: 0, dpr: 1 };
  let fx = 0.5; // encuadre, igual que el object-position del póster
  let fy = 0.5;

  const wake = () => {
    if (!raf && visible) raf = requestAnimationFrame(tick);
  };

  const scrollProgress = () => {
    const r = story.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - pin.offsetHeight));
  };

  const openReel = () => {
    reel?.destroy();
    drawn = '';
    reel = new Reel(tall.matches ? 'tall' : 'wide', {
      stills: calm ? [0, 0.3, 0.6, 1].map((p) => Math.round(stillAt(p) * LAST)) : null,
      onFrame: () => {
        drawn = '';
        wake();
      },
    });
    wake();
  };

  const measure = () => {
    box = { w: canvas.clientWidth, h: canvas.clientHeight, dpr: Math.min(window.devicePixelRatio || 1, 2) };
    [fx, fy] = getComputedStyle(canvas).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    drawn = '';
    wake();
  };

  function place(bitmap) {
    const { w, h } = box;
    const k = Math.max(w / bitmap.width, h / bitmap.height);
    return { x: (w - bitmap.width * k) * fx, y: (h - bitmap.height * k) * fy, w: bitmap.width * k, h: bitmap.height * k };
  }

  function paint(f) {
    const a = indexBefore(f);
    const b = Math.min(a + 1, FRAMES.length - 1);
    const mix = b === a ? 0 : (f - FRAMES[a]) / (FRAMES[b] - FRAMES[a]);
    reel.moveTo(mix > 0.5 ? b : a);
    const pair = reel.bitmaps.has(a) && reel.bitmaps.has(b);
    const under = pair ? a : reel.nearest(f);
    if (under < 0) return null;
    const alpha = pair ? Math.round(mix * 32) / 32 : 0;
    const id = `${under}|${alpha}`;
    const rect = place(reel.bitmaps.get(under));
    if (id !== drawn) {
      drawn = id;
      const W = Math.round(box.w * box.dpr);
      const H = Math.round(box.h * box.dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      ctx.setTransform(box.dpr, 0, 0, box.dpr, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      ctx.globalAlpha = 1;
      ctx.drawImage(reel.bitmaps.get(under), rect.x, rect.y, rect.w, rect.h);
      if (alpha > 0) {
        ctx.globalAlpha = alpha;
        ctx.drawImage(reel.bitmaps.get(b), rect.x, rect.y, rect.w, rect.h);
      }
    }
    return rect;
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min((now - before) / 1000, 1 / 30) || 1 / 60;
    before = now;
    const goal = scrollProgress();
    if (goal > 0) reel.resume();

    if (pos === null || calm) pos = goal;
    // Resorte con amortiguamiento crítico: acelera y frena parejo a cualquier frecuencia de pantalla
    const stiffness = 15;
    vel += (stiffness * stiffness * (goal - pos) - 2 * stiffness * vel) * dt;
    pos += vel * dt;
    const still = Math.abs(goal - pos) < 0.0002 && Math.abs(vel) < 0.002;
    if (still || calm) {
      pos = goal;
      vel = 0;
    }

    const target = calm ? Math.round(stillAt(pos) * LAST) : filmAt(pos) * LAST;
    let settling = false;
    if (still && !calm) {
      // Al detenerse, se acomoda en el cuadro real más cercano para que se vea nítido
      const a = indexBefore(target);
      const b = Math.min(a + 1, FRAMES.length - 1);
      const rest = target - FRAMES[a] > FRAMES[b] - target ? FRAMES[b] : FRAMES[a];
      film += (rest - film) * (1 - Math.exp(-dt * 9));
      settling = Math.abs(rest - film) > 0.01;
      if (!settling) film = rest;
    } else {
      // Retoma desde el cuadro en que descansaba, sin brinco
      const gap = target - film;
      film = calm || Math.abs(gap) > 6 ? target : film + gap * (1 - Math.exp(-dt * 40));
    }

    const rect = paint(film);
    const i = indexBefore(film);
    const j = Math.min(i + 1, FRAMES.length - 1);
    const m = i === j ? 0 : (film - FRAMES[i]) / (FRAMES[j] - FRAMES[i]);
    const [p, q] = [SPOTS[reel.shape][i], SPOTS[reel.shape][j]];
    const at = rect && p.map((v, k) => (k % 2 ? rect.y + canvas.offsetTop : rect.x) + (v + (q[k] - v) * m) * (k % 2 ? rect.h : rect.w));
    onUpdate({ progress: pos, film: film / LAST, spots: at, shape: reel.shape });

    if (!still || settling) wake();
  }

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    before = performance.now();
    wake();
  });
  const ro = new ResizeObserver(measure);
  io.observe(story);
  ro.observe(canvas);
  tall.addEventListener('change', openReel);
  window.addEventListener('scroll', wake, { passive: true });
  openReel();
  measure();

  return () => {
    cancelAnimationFrame(raf);
    raf = 0;
    visible = false;
    io.disconnect();
    ro.disconnect();
    tall.removeEventListener('change', openReel);
    window.removeEventListener('scroll', wake);
    reel.destroy();
  };
}
