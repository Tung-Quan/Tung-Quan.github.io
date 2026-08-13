const SELECTORS = {
  header: "[data-site-header]",
  navToggle: ".nav-toggle",
  navLinks: ".nav-links a",
  localTime: "#local-time",
  split: "[data-split]",
  revealBlock: ".reveal-block",
  revealRow: ".reveal-row",
  magnetic: "[data-magnetic]"
};

const state = {
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  coarsePointer: window.matchMedia("(pointer: coarse)").matches
};

function hasAnime() {
  return typeof window.anime === "function";
}

function splitTextLines() {
  document.querySelectorAll(SELECTORS.split).forEach((element) => {
    if (element.dataset.splitReady === "true") return;
    const directSpans = Array.from(element.children).filter((child) => child.tagName === "SPAN");

    if (directSpans.length) {
      directSpans.forEach((span) => {
        span.classList.add("split-line");
        span.innerHTML = `<span>${span.textContent}</span>`;
      });
    } else {
      const text = element.textContent.trim();
      element.textContent = "";
      text.split(" / ").forEach((part, index, parts) => {
        const line = document.createElement("span");
        line.className = "split-line";
        line.innerHTML = `<span>${part}${index < parts.length - 1 ? " /" : ""}</span>`;
        element.appendChild(line);
      });
    }

    element.dataset.splitReady = "true";
  });
}

function prepareMotionState() {
  if (state.reducedMotion) return;

  document.querySelectorAll(".split-line").forEach((line) => {
    line.style.display = "block";
    line.style.overflow = "hidden";
    const child = line.firstElementChild;
    if (child) {
      child.style.display = "block";
      child.style.transform = "translateY(112%)";
    }
  });

  document.querySelectorAll(`${SELECTORS.revealBlock}, ${SELECTORS.revealRow}, .reveal-line, .reveal-sculpture, .reveal-cta`).forEach((element) => {
    element.style.opacity = "0";
    element.style.transform = element.classList.contains("reveal-sculpture") ? "scale(0.92) rotate(-2deg)" : "translateY(24px)";
  });
}

function animateTextReveal(target) {
  if (state.reducedMotion || !hasAnime()) {
    target.querySelectorAll(".split-line > span").forEach((span) => {
      span.style.transform = "translateY(0)";
    });
    return;
  }

  window.anime({
    targets: target.querySelectorAll(".split-line > span"),
    translateY: ["112%", "0%"],
    duration: 980,
    delay: window.anime.stagger(80),
    easing: "cubicBezier(.16,1,.3,1)"
  });
}

function animateSectionEnter(target) {
  if (state.reducedMotion || !hasAnime()) {
    target.style.opacity = "1";
    target.style.transform = "translateY(0)";
    return;
  }

  window.anime({
    targets: target,
    opacity: [0, 1],
    translateY: [24, 0],
    duration: 760,
    easing: "cubicBezier(.16,1,.3,1)"
  });
}

function initMotion() {
  splitTextLines();
  prepareMotionState();

  if (hasAnime() && !state.reducedMotion) {
    window.anime({
      targets: ".brand, .nav-links li, .nav-status",
      opacity: [0, 1],
      translateY: [-10, 0],
      delay: window.anime.stagger(55),
      duration: 650,
      easing: "cubicBezier(.16,1,.3,1)"
    });
  }

  const heroTitle = document.querySelector(".hero-title");
  if (heroTitle) animateTextReveal(heroTitle);
  document.querySelectorAll(".hero-meta p").forEach((item, index) => {
    if (!hasAnime() || state.reducedMotion) return;
    window.anime({
      targets: item,
      opacity: [0, 1],
      translateY: [12, 0],
      delay: 320 + index * 65,
      duration: 650,
      easing: "cubicBezier(.16,1,.3,1)"
    });
  });

  document.querySelectorAll(".hero .reveal-line, .hero .reveal-block, .hero .reveal-cta").forEach((item, index) => {
    if (!hasAnime() || state.reducedMotion) {
      item.style.opacity = "1";
      item.style.transform = "translateY(0)";
      return;
    }

    window.anime({
      targets: item,
      opacity: [0, 1],
      translateY: [24, 0],
      delay: 520 + index * 90,
      duration: 760,
      easing: "cubicBezier(.16,1,.3,1)"
    });
  });

  const heroVisual = document.querySelector(".hero .reveal-sculpture");
  if (heroVisual) {
    if (!hasAnime() || state.reducedMotion) {
      heroVisual.style.opacity = "1";
      heroVisual.style.transform = "scale(1) rotate(0deg)";
    } else {
      window.anime({
        targets: heroVisual,
        opacity: [0, 1],
        scale: [0.92, 1],
        rotate: ["-2deg", "0deg"],
        delay: 780,
        duration: 900,
        easing: "cubicBezier(.16,1,.3,1)"
      });
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || entry.target.dataset.animated === "true") return;
        entry.target.dataset.animated = "true";

        if (entry.target.matches(SELECTORS.split)) {
          animateTextReveal(entry.target);
        } else {
          animateSectionEnter(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.18 }
  );

  document.querySelectorAll(`${SELECTORS.split}, ${SELECTORS.revealBlock}, ${SELECTORS.revealRow}, .reveal-line, .reveal-sculpture, .reveal-cta`).forEach((item) => {
    if (!item.closest(".hero")) observer.observe(item);
  });
}

function initNavigation() {
  const header = document.querySelector(SELECTORS.header);
  const button = document.querySelector(SELECTORS.navToggle);
  const links = document.querySelectorAll(SELECTORS.navLinks);

  button?.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("nav-open");
    button.setAttribute("aria-expanded", String(isOpen));
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      document.body.classList.remove("nav-open");
      button?.setAttribute("aria-expanded", "false");
    });
  });

  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const sectionLinks = Array.from(links).filter((link) => link.hash);
  const sections = sectionLinks.map((link) => document.querySelector(link.hash)).filter(Boolean);
  const activeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => {
          link.classList.toggle("is-active", link.hash === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
  );
  sections.forEach((section) => activeObserver.observe(section));
}

function initLocalTime() {
  const time = document.querySelector(SELECTORS.localTime);
  if (!time) return;

  const update = () => {
    time.textContent = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh"
    }).format(new Date());
  };

  update();
  window.setInterval(update, 30000);
}

function initMagneticLinks() {
  if (state.coarsePointer || state.reducedMotion) return;

  document.querySelectorAll(SELECTORS.magnetic).forEach((element) => {
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
      element.style.transform = `translate(${x}px, ${y}px)`;
    });
    element.addEventListener("pointerleave", () => {
      element.style.transform = "translate(0, 0)";
    });
  });
}

async function initHeroSculpture() {
  const canvas = document.getElementById("hero-sculpture-canvas");
  if (!canvas) return;
  const frame = canvas.closest(".hero-sculpture") || canvas.parentElement;

  let THREE = window.THREE;
  if (!THREE) {
    try {
      THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js");
    } catch {
      return;
    }
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 6.05);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setClearColor(0x000000, 0);
  frame?.classList.add("is-webgl-ready");

  const group = new THREE.Group();
  scene.add(group);

  const isMobile = () => window.innerWidth < 768;
  const ribbonSegments = isMobile() ? 44 : 76;
  const ribbonCrossSections = isMobile() ? 6 : 10;
  const ribbonLength = 4.8;
  const ribbonWidth = 0.84;
  const vertices = [];
  const indices = [];
  const centerline = [];

  const centerAt = (u) => ({
    x: u * ribbonLength * 0.5,
    y: Math.sin(u * 2.15) * 0.34 + u * 0.08,
    z: Math.sin(u * 2.9) * 0.34
  });

  for (let i = 0; i <= ribbonSegments; i += 1) {
    const t = i / ribbonSegments;
    const u = t * 2 - 1;
    const center = centerAt(u);
    const next = centerAt(Math.min(1, u + 0.01));
    const tangentX = next.x - center.x;
    const tangentY = next.y - center.y;
    const normalLength = Math.hypot(tangentX, tangentY) || 1;
    const normalX = -tangentY / normalLength;
    const normalY = tangentX / normalLength;
    const twist = Math.sin(u * 2.4) * 0.78;
    const taper = 0.72 + Math.sin(t * Math.PI) * 0.28;
    centerline.push(new THREE.Vector3(center.x, center.y, center.z + 0.035));

    for (let j = 0; j <= ribbonCrossSections; j += 1) {
      const v = (j / ribbonCrossSections) * 2 - 1;
      const width = v * ribbonWidth * taper;
      const edgeCurl = Math.pow(Math.abs(v), 1.9) * 0.1;
      vertices.push(
        center.x + normalX * width * Math.cos(twist),
        center.y + normalY * width * Math.cos(twist) + Math.sin(u * 1.5 + v) * 0.035,
        center.z + width * Math.sin(twist) + edgeCurl
      );
    }
  }

  for (let i = 0; i < ribbonSegments; i += 1) {
    for (let j = 0; j < ribbonCrossSections; j += 1) {
      const a = i * (ribbonCrossSections + 1) + j;
      const b = a + 1;
      const c = a + ribbonCrossSections + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const basePositions = Float32Array.from(geometry.attributes.position.array);

  const sheetMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf0ede4,
    metalness: 0.64,
    roughness: 0.18,
    clearcoat: 0.62,
    clearcoatRoughness: 0.18,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.84
  });

  const sheet = new THREE.Mesh(geometry, sheetMaterial);
  sheet.rotation.set(-0.18, -0.34, -0.18);
  group.add(sheet);

  const edgeGeometry = new THREE.EdgesGeometry(geometry, 14);
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: 0x111111,
    transparent: true,
    opacity: 0.16
  });
  const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  edges.rotation.copy(sheet.rotation);
  group.add(edges);

  const ridgeGeometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(centerline), 96, 0.012, 8, false);
  const ridgeMaterial = new THREE.MeshBasicMaterial({
    color: 0x4d63ff,
    transparent: true,
    opacity: 0.86
  });
  const ridge = new THREE.Mesh(ridgeGeometry, ridgeMaterial);
  ridge.rotation.copy(sheet.rotation);
  group.add(ridge);

  const key = new THREE.DirectionalLight(0xffffff, 2.25);
  key.position.set(2.4, 2.6, 4.5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x4d63ff, 0.58);
  fill.position.set(-2.2, -1.2, 2);
  scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, 0.64));

  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let visible = true;
  let frameId = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1 : 1.5));
    renderer.setSize(width, height, false);
  };

  const renderOnce = () => {
    const narrow = window.innerWidth < 900;
    group.position.set(narrow ? 0.02 : 0.32, narrow ? -0.08 : 0, 0);
    group.scale.setScalar(narrow ? 0.86 : 1.08);
    renderer.render(scene, camera);
  };

  const onPointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    target.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
    target.y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
  };

  const visibilityObserver = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
  });
  const hero = document.querySelector(".hero");
  if (hero) visibilityObserver.observe(hero);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  resize();

  const cleanup = () => {
    cancelAnimationFrame(frameId);
    window.removeEventListener("pointermove", onPointerMove);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    geometry.dispose();
    edgeGeometry.dispose();
    ridgeGeometry.dispose();
    sheetMaterial.dispose();
    edgeMaterial.dispose();
    ridgeMaterial.dispose();
    renderer.dispose();
  };

  window.addEventListener("pagehide", cleanup, { once: true });

  if (state.reducedMotion) {
    renderOnce();
    return;
  }

  const animate = (time) => {
    frameId = requestAnimationFrame(animate);
    if (!visible && window.scrollY > window.innerHeight * 1.4) return;

    pointer.x += (target.x - pointer.x) * 0.06;
    pointer.y += (target.y - pointer.y) * 0.06;
    const heroProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
    const positions = geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
      const x = basePositions[i];
      const y = basePositions[i + 1];
      const z = basePositions[i + 2];
      positions[i + 2] = z + Math.sin(time * 0.0011 + x * 1.15 + y * 2.2) * 0.014;
    }
    geometry.attributes.position.needsUpdate = true;

    const narrow = window.innerWidth < 900;
    const maxTilt = Math.PI / 36;
    group.rotation.x = pointer.y * maxTilt - heroProgress * 0.035;
    group.rotation.y = pointer.x * maxTilt + heroProgress * 0.045;
    group.rotation.z = pointer.x * 0.018;
    group.position.x = narrow ? 0.02 : 0.32 - heroProgress * 0.08;
    group.position.y = (narrow ? -0.08 : 0.02) + heroProgress * 0.18;
    group.scale.setScalar((narrow ? 0.86 : 1.08) + heroProgress * 0.08);
    key.position.x = 2.4 + pointer.x * 0.5;
    key.position.y = 2.6 - pointer.y * 0.35;
    camera.position.z = 6.05 - heroProgress * 0.18;

    renderer.render(scene, camera);
  };

  frameId = requestAnimationFrame(animate);
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initLocalTime();
  initMotion();
  initMagneticLinks();
  initHeroSculpture();
});
