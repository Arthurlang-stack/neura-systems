type Point = { x: number; y: number; z: number };
type Frame = { progress: number; x: number; y: number };

function randomSource(seed: number) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const random = randomSource(5168);
const fibers = Array.from({ length: 255 }, (_, index) => {
  const side = index % 2 ? 1 : -1;
  const front = index >= 156;
  const height = random();
  const arc = random();
  const spread = random();
  const phase = random() * Math.PI * 2;
  const depth = random();
  const points = Array.from({ length: 39 }, (_, sample): Point => {
    const t = sample / 38;
    const wave = Math.sin(t * (6 + arc * 6) + phase) * t * (.50 + t * .50);
    const ripple = Math.sin(t * (17 + height * 4) + phase) * t;
    const x = t * side * (.49 + spread * .23) + wave * .038 + ripple * .009;
    const y = front
      ? Math.pow(t, .8) * (.045 + height * .29) + wave * .058 + ripple * .018
      : -(Math.pow(t, .68 + height * .78) * (.05 + height * .27) + Math.pow(t, 2.4 + arc * 1.9) * (.17 + height * .47))
        + wave * (.08 + spread * .07) + ripple * .014;
    const z = depth * 1.5 + Math.sin(t * 3.8 + phase) * .58;
    return { x, y, z };
  });
  return { points, front, depth, alpha: .10 + random() * .62, light: random(), phase };
});

const sparks = Array.from({ length: 370 }, () => ({
  fiber: Math.floor(random() * fibers.length),
  sample: 3 + Math.floor(random() * 33),
  size: random(),
  alpha: .35 + random() * .65,
}));
const connections = Array.from({ length: 675 }, () => ({
  fiber: Math.floor(random() * fibers.length),
  stride: 2 + Math.floor(random() * 10) * 2,
  sample: 4 + Math.floor(random() * 29),
}));

export function mountContactFilaments(canvas: HTMLCanvasElement, read: () => Frame) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  let width = 0;
  let height = 0;
  let request = 0;
  let visible = false;

  function light(context: CanvasRenderingContext2D, x: number, y: number, radius: number, strength: number) {
    const glow = context.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, `rgba(241,255,255,${strength})`);
    glow.addColorStop(.15, `rgba(42,226,255,${strength * .85})`);
    glow.addColorStop(.42, `rgba(11,143,255,${strength * .28})`);
    glow.addColorStop(1, "rgba(8,83,225,0)");
    context.fillStyle = glow;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function paint() {
    request = 0;
    if (!visible || document.hidden || !width || !height || !ctx) return;
    const { progress, x, y } = read();
    const mobile = width < 680;
    const scale = Math.min(width, height * 1.92);
    const centerX = width * .5 + x * 9;
    const centerY = height * (mobile ? .744 : .717) + y * 7;
    const tightness = .54 + progress * .46;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";

    const projection = fibers.map(fiber => fiber.points.map((point, sample) => {
      const t = sample / 38;
      const swell = (1 - tightness) * Math.pow(1 - t, 2);
      const perspective = 1 + point.z * .12;
      return [
        centerX + (point.x * width * perspective + Math.cos(fiber.phase) * swell * scale * .32) + x * point.z * 19 * t,
        centerY + (point.y * height * perspective + Math.sin(fiber.phase) * (swell * scale * .19 + Math.sin(t * 11) * (1 - t) ** 4 * scale * .021))
          + y * point.z * 16 * t,
      ];
    }));

    const haze = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, scale * .29);
    haze.addColorStop(0, `rgba(0,135,255,${.11 + progress * .14})`);
    haze.addColorStop(.46, "rgba(0,87,167,.075)");
    haze.addColorStop(1, "rgba(0,55,110,0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);

    for (const connection of connections) {
      const { fiber, stride, sample } = connection;
      const a = projection[fiber][sample];
      const b = projection[(fiber + stride) % fibers.length][sample + 2];
      const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (distance > scale * .075) continue;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.strokeStyle = `rgba(59,169,255,${.34 - distance / scale * 2.5})`;
      ctx.lineWidth = .5;
      ctx.stroke();
    }

    for (const [index, fiber] of fibers.entries()) {
      const points = projection[index];
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length - 1; i++) {
        const [a, b] = points[i];
        const [c, d] = points[i + 1];
        ctx.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2);
      }
      const tint = fiber.light > .30 ? "15,147,255" : "40,227,255";
      if (fiber.light > .82) {
        ctx.lineWidth = fiber.front ? 6 : 3.5;
        ctx.strokeStyle = `rgba(${tint},${fiber.alpha * .11})`;
        ctx.stroke();
      }
      ctx.lineWidth = fiber.light > .82 ? 1.45 : fiber.front ? .78 : .56;
      ctx.strokeStyle = `rgba(${tint},${fiber.alpha * (.58 + progress * .28)})`;
      ctx.stroke();
    }

    for (const spark of sparks) {
      const [a, b] = projection[spark.fiber][spark.sample];
      if (a < -30 || a > width + 30 || b < -30 || b > height + 30) continue;
      const size = spark.size;
      if (size > .54) light(ctx, a, b, 4 + Math.pow(size, 5) * (fibers[spark.fiber].front ? 21 : 11), spark.alpha * .58);
      ctx.beginPath();
      ctx.arc(a, b, .55 + Math.pow(size, 3) * 2.1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(77,198,255,${spark.alpha})`;
      ctx.fill();
    }

    for (let i = 0; i < 25; i++) {
      const lane = (i * 17) % fibers.length;
      const t = 2 + ((i * 9 + (1 - progress) * (25 + i % 5)) % 33);
      const a = projection[lane][Math.floor(t)];
      const b = projection[lane][Math.ceil(t)];
      const mix = t % 1;
      light(ctx, a[0] + (b[0] - a[0]) * mix, a[1] + (b[1] - a[1]) * mix, i % 5 === 0 ? 16 : 8, .54);
    }
    const flareLength = scale * (.055 + progress * .09);
    const flare = ctx.createLinearGradient(centerX - flareLength, centerY, centerX + flareLength, centerY);
    flare.addColorStop(0, "rgba(11,139,255,0)");
    flare.addColorStop(.43, "rgba(29,214,255,.34)");
    flare.addColorStop(.5, `rgba(221,252,255,${.43 + progress * .48})`);
    flare.addColorStop(.57, "rgba(29,214,255,.34)");
    flare.addColorStop(1, "rgba(11,139,255,0)");
    ctx.fillStyle = flare;
    ctx.fillRect(centerX - flareLength, centerY - 1.4, flareLength * 2, 2.8);
    light(ctx, centerX, centerY, scale * (.040 + progress * .053), .70 + progress * .30);
    light(ctx, centerX, centerY, scale * (.024 + progress * .024), .83 + progress * .17);
    ctx.globalCompositeOperation = "source-over";
    canvas.dataset.progress = progress.toFixed(3);
  }

  function invalidate() {
    if (visible && !document.hidden && !request) request = requestAnimationFrame(paint);
  }

  const observer = new ResizeObserver(() => {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const ratio = Math.min(window.devicePixelRatio, 1.45);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    invalidate();
  });
  observer.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  });
  intersection.observe(canvas);
  document.addEventListener("visibilitychange", invalidate);
  canvas.addEventListener("contact-frame", invalidate);
  return () => {
    observer.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", invalidate);
    cancelAnimationFrame(request);
    canvas.removeEventListener("contact-frame", invalidate);
  };
}
