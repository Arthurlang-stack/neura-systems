"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import * as THREE from "three";
import { makeNeuralField, NEURAL_ASPECT, NEURAL_FOV, NEURAL_TANGENT, neuralCue } from "./neuralField";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(change: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

const fieldVertex = `
  attribute float aFlow, aTone, aDeep;
  uniform vec2 registrationScale, registrationShift;
  uniform float density;
  varying float flow, tone, deep, distanceToEye;
  void main() {
    vec3 p = position;
    p.xy = p.xy * registrationScale + registrationShift * (10. - p.z);
    vec4 view = modelViewMatrix * vec4(p, 1.);
    flow = aFlow;
    tone = aTone;
    deep = aDeep;
    distanceToEye = -view.z;
    gl_PointSize = density * clamp((17. + 34. * tone) / max(.85, distanceToEye), 2.0, 14.);
    gl_Position = projectionMatrix * view;
  }
`;

const fieldFragment = `
  uniform float time, field, landing;
  varying float flow, tone, deep, distanceToEye;
  void main() {
    float distanceFog = smoothstep(.62, 3.5, distanceToEye)
      * (1. - smoothstep(13., 35., distanceToEye));
    float wave = fract(flow - time * .22);
    float pulse = pow(1. - smoothstep(.018, .24, wave), 1.8);
    vec3 blue = vec3(.075,.25,1.);
    vec3 cyan = vec3(.16,.86,1.);
    vec3 color = mix(blue, cyan, tone * .72 + pulse * .27);
    float strength = mix(.053, .68, field) * mix(1., mix(.05, 1., field), deep);
    strength *= mix(1., .26, landing);
    float alpha = strength * distanceFog * (.24 + tone * .32 + pulse * .52);
    #ifdef AXON
      alpha *= 1.17 * smoothstep(1.4, 4.4, distanceToEye);
      color = mix(color, vec3(.74,.96,1.), pulse * .35);
    #endif
    #ifdef NODE
      float d = length(gl_PointCoord - .5);
      float halo = 1. - smoothstep(.02, .5, d);
      float core = 1. - smoothstep(.02, .16, d);
      alpha *= (halo * halo * .88 + core * .72) * (.34 + pulse * .9 + tone * .54);
      color = mix(color, vec3(.77,.98,1.), core * .54);
    #endif
    gl_FragColor = vec4(color, alpha);
  }
`;

function mountNeuralEnvironment(host: HTMLDivElement) {
  const stage = host.closest<HTMLElement>("[data-hero-handoff]");
  const hero = stage?.querySelector<HTMLElement>("#inicio");
  if (!stage || !hero) return;
  const canvas = document.createElement("canvas");
  const compact = window.matchMedia("(max-width: 740px), (pointer: coarse)");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (!context) return;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  } catch {
    return;
  }
  renderer.setClearColor(0x000000, 0);
  host.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(NEURAL_FOV, 1, .10, 43);
  const graph = makeNeuralField(compact.matches);
  const registrationScale = new THREE.Vector2(1, 1);
  const registrationShift = new THREE.Vector2();
  const drift = new THREE.Vector2();
  const wantedDrift = new THREE.Vector2();
  const uniforms = {
    registrationScale: { value: registrationScale },
    registrationShift: { value: registrationShift },
    time: { value: 0 },
    density: { value: 1 },
    field: { value: 0 },
    landing: { value: 0 },
  };

  const fieldMaterials = [undefined, "AXON", "NODE"].map(mode => new THREE.ShaderMaterial({
    vertexShader: fieldVertex,
    fragmentShader: fieldFragment,
    ...(mode ? { defines: { [mode]: 1 } } : {}),
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  const network = [
    new THREE.LineSegments(graph.lines, fieldMaterials[0]),
    new THREE.Mesh(graph.tubes, fieldMaterials[1]),
    new THREE.Points(graph.nodes, fieldMaterials[2]),
  ];
  network.forEach((object, index) => {
    object.frustumCulled = false;
    object.renderOrder = index + 1;
    scene.add(object);
  });

  const crop = new THREE.Vector2(1, 1);
  const imageAnchor = new THREE.Vector2(.5, .5);
  const photo = new THREE.Texture();
  const photoGeometry = new THREE.PlaneGeometry(2, 2);
  const photoUniforms = {
    image: { value: photo },
    crop: { value: crop },
    anchor: { value: imageAnchor },
    drift: { value: drift },
    presence: { value: 1 },
    reveal: { value: 0 },
    mobile: { value: 0 },
  };
  const photoMaterial = new THREE.ShaderMaterial({
    uniforms: photoUniforms,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    vertexShader: `
      varying vec2 screenUv;
      void main() { screenUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
    `,
    fragmentShader: `
      uniform sampler2D image;
      uniform vec2 crop, anchor, drift;
      uniform float presence, reveal, mobile;
      varying vec2 screenUv;
      void main() {
        // The photograph is registered to the opening projection. Its UV scale
        // never changes during the dive; only the camera and the actual fibers move.
        vec2 uv = anchor + (screenUv - anchor) * crop * .952
          + crop * vec2(drift.x * .011, drift.y * .01) * presence;
        vec3 plate = texture2D(image, clamp(uv, 0., 1.)).rgb;
        float axis = screenUv.x - screenUv.y * .16;
        float edge = smoothstep(-.27 + reveal * 1.54, -.13 + reveal * 1.54, axis);
        gl_FragColor = vec4(mix(plate, vec3(.008,.022,.042), mobile * .28), presence * edge);
      }
    `,
  });
  const backdrop = new THREE.Mesh(photoGeometry, photoMaterial);
  backdrop.renderOrder = 0;
  backdrop.frustumCulled = false;
  backdrop.visible = false;
  scene.add(backdrop);
  const image = new Image();
  let imageReady = false;
  let lost = false;
  let visible = false;
  let frame = 0;
  let lastRender = 0;
  let previous = 0;

  function resize() {
    const width = host.clientWidth;
    const height = hero!.offsetHeight;
    if (!width || !height) return;
    host.style.setProperty("--neural-height", `${height}px`);
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact.matches ? 1.06 : 1.36));
    uniforms.density.value = renderer.getPixelRatio();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    crop.set(Math.min(1, camera.aspect / NEURAL_ASPECT), Math.min(1, NEURAL_ASPECT / camera.aspect));
    imageAnchor.x = width <= 520 ? .58 : width <= 899 ? .62 : .5;
    photoUniforms.mobile.value = width <= 899 ? 1 : 0;
    const zoom = .952;
    const plateCenter = imageAnchor.x + (.5 - imageAnchor.x) * crop.x * zoom;
    registrationScale.set(camera.aspect / (NEURAL_ASPECT * crop.x * zoom), 1 / (crop.y * zoom));
    registrationShift.set((.5 - plateCenter) * 2 * NEURAL_TANGENT * camera.aspect / (crop.x * zoom), 0);
  }

  const cameraPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 10),
    new THREE.Vector3(.58, .21, 6.35),
    new THREE.Vector3(1.62, -.25, 2.2),
    new THREE.Vector3(1.22, -.42, -2.4),
    new THREE.Vector3(1.83, .16, -7.2),
    new THREE.Vector3(2.06, .48, -10.1),
  ]);
  const cameraPoint = new THREE.Vector3();

  function canRender() {
    return visible && !document.hidden && !lost;
  }

  function render(now: number) {
    frame = 0;
    if (!canRender()) return;
    // Limit even on high refresh displays. Scroll-driven changes draw on the
    // next available frame; the ambient pulses tick more slowly behind the cards.
    const progress = Number(stage!.dataset.handoffProgress) || 0;
    const cue = neuralCue(progress);
    const interval = progress > .985 ? 48 : compact.matches ? 29 : 22;
    if (now - lastRender >= interval) {
      const delta = previous ? Math.min(.075, (now - previous) / 1000) : 1 / 60;
      previous = lastRender = now;
      uniforms.time.value += delta;
      const time = uniforms.time.value;
      drift.lerp(wantedDrift, 1 - Math.exp(-4 * delta));
      uniforms.field.value = cue.field;
      uniforms.landing.value = cue.landing;
      photoUniforms.presence.value = cue.image;
      photoUniforms.reveal.value = Number(stage!.style.getPropertyValue("--handoff-mask")) || 0;
      backdrop.visible = imageReady && cue.image > .001;

      cameraPath.getPoint(cue.dive, cameraPoint);
      const look = 1 - cue.dive * .66;
      camera.position.set(
        cameraPoint.x + (drift.x * .95 + Math.sin(time * .45) * .17) * look,
        cameraPoint.y + (drift.y * .55 + Math.cos(time * .35) * .10) * look,
        cameraPoint.z,
      );
      camera.lookAt(cameraPoint.x + (camera.position.x - cameraPoint.x) * .15 + cue.dive * .62,
        cameraPoint.y + (camera.position.y - cameraPoint.y) * .15 + cue.landing * .21, cameraPoint.z - 10);
      renderer.render(scene, camera);

      if (imageReady && !stage!.hasAttribute("data-neural-ready")) stage!.dataset.neuralReady = "";
      const depth = camera.position.z.toFixed(2);
      const presence = cue.image.toFixed(3);
      if (canvas.dataset.neuralDepth !== depth) canvas.dataset.neuralDepth = depth;
      if (canvas.dataset.neuralImage !== presence) canvas.dataset.neuralImage = presence;
    }
    frame = requestAnimationFrame(render);
  }

  function syncLoop() {
    if (!canRender()) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
    } else if (!frame) frame = requestAnimationFrame(render);
  }

  image.onload = () => {
    photo.image = image;
    photo.minFilter = THREE.LinearFilter;
    photo.generateMipmaps = false;
    photo.needsUpdate = true;
    imageReady = true;
    syncLoop();
  };
  image.src = "/images/neural-hero.png";

  function contextLost() {
    lost = true;
    canvas.hidden = true;
    delete stage!.dataset.neuralReady;
    syncLoop();
  }
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const bounds = host.getBoundingClientRect();
    wantedDrift.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (event.clientY - bounds.top) / bounds.height * 2);
  };
  const center = () => wantedDrift.set(0, 0);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncLoop();
  });
  observer.observe(host);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(hero);
  resizeObserver.observe(host);
  resize();
  compact.addEventListener("change", resize);
  stage.addEventListener("pointermove", move, { passive: true });
  stage.addEventListener("pointerleave", center);
  canvas.addEventListener("webglcontextlost", contextLost);
  document.addEventListener("visibilitychange", syncLoop);

  return () => {
    image.onload = null;
    cancelAnimationFrame(frame);
    observer.disconnect();
    resizeObserver.disconnect();
    compact.removeEventListener("change", resize);
    stage.removeEventListener("pointermove", move);
    stage.removeEventListener("pointerleave", center);
    canvas.removeEventListener("webglcontextlost", contextLost);
    document.removeEventListener("visibilitychange", syncLoop);
    delete stage.dataset.neuralReady;
    host.style.removeProperty("--neural-height");
    network.forEach(object => object.geometry.dispose());
    fieldMaterials.forEach(material => material.dispose());
    photoGeometry.dispose();
    photoMaterial.dispose();
    photo.dispose();
    renderer.dispose();
    canvas.remove();
  };
}

export function NeuralEnvironment() {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);

  useEffect(() => {
    if (reduced || !host.current) return;
    return mountNeuralEnvironment(host.current);
  }, [reduced]);

  return <div className="neural-environment" aria-hidden="true">
    <div className="neural-environment-frame" data-neural-environment ref={host} />
  </div>;
}
