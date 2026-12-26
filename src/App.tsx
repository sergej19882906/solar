import { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface PlanetData {
  name: string;
  diameter: string;
  distance: string;
  period: string;
  temp: string;
  moons: string;
  color: string;
  radius: number;
  orbitRadius: number;
  speed: number;
  gradient: [string, string];
  hasRing?: boolean;
  mesh?: THREE.Mesh;
  orbitLine?: THREE.Line;
  angle?: number;
  moonsData?: MoonData[];
  axialTilt?: number;
  atmosphere?: { color: string; opacity: number };
}

interface MoonData {
  name: string;
  radius: number;
  orbitRadius: number;
  speed: number;
  color: string;
  mesh?: THREE.Mesh;
  angle?: number;
}

const planetsData: PlanetData[] = [
  {
    name: "Меркурий",
    diameter: "4 879 км",
    distance: "57.9 млн км",
    period: "88 дней",
    temp: "от −173 до +427 °C",
    moons: "0",
    color: "#a0a0a0",
    radius: 0.38,
    orbitRadius: 8,
    speed: 4.15,
    gradient: ["#b8b8b8", "#6a6a6a"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.034,
  },
  {
    name: "Венера",
    diameter: "12 104 км",
    distance: "108.2 млн км",
    period: "225 дней",
    temp: "+462 °C",
    moons: "0",
    color: "#e8c870",
    radius: 0.95,
    orbitRadius: 12,
    speed: 1.62,
    gradient: ["#f0d890", "#c49840"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 2.64,
    atmosphere: { color: "#ffdd88", opacity: 0.3 },
  },
  {
    name: "Земля",
    diameter: "12 756 км",
    distance: "149.6 млн км",
    period: "365.25 дней",
    temp: "от −89 до +57 °C",
    moons: "1",
    color: "#4488cc",
    radius: 1.0,
    orbitRadius: 16,
    speed: 1.0,
    gradient: ["#5599dd", "#2266aa"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.41,
    atmosphere: { color: "#88bbff", opacity: 0.15 },
    moonsData: [
      { name: "Луна", radius: 0.27, orbitRadius: 2.0, speed: 3.5, color: "#ccccbb", angle: 0 },
    ],
  },
  {
    name: "Марс",
    diameter: "6 792 км",
    distance: "227.9 млн км",
    period: "687 дней",
    temp: "от −87 до −5 °C",
    moons: "2",
    color: "#cc5533",
    radius: 0.53,
    orbitRadius: 21,
    speed: 0.53,
    gradient: ["#dd6644", "#993322"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.44,
    atmosphere: { color: "#ff8866", opacity: 0.08 },
    moonsData: [
      { name: "Фобос", radius: 0.1, orbitRadius: 1.2, speed: 5.0, color: "#998877", angle: 0 },
      { name: "Деймос", radius: 0.07, orbitRadius: 1.6, speed: 3.0, color: "#887766", angle: Math.PI },
    ],
  },
  {
    name: "Юпитер",
    diameter: "142 984 км",
    distance: "778.5 млн км",
    period: "11.86 лет",
    temp: "−108 °C",
    moons: "95",
    color: "#d4a060",
    radius: 2.8,
    orbitRadius: 30,
    speed: 0.084,
    gradient: ["#e0b878", "#b07838"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.05,
    moonsData: [
      { name: "Ио", radius: 0.22, orbitRadius: 4.2, speed: 4.0, color: "#ddcc44", angle: 0 },
      { name: "Европа", radius: 0.2, orbitRadius: 5.0, speed: 3.0, color: "#ccbbaa", angle: Math.PI * 0.5 },
      { name: "Ганимед", radius: 0.28, orbitRadius: 6.0, speed: 2.0, color: "#aa9988", angle: Math.PI },
      { name: "Каллисто", radius: 0.25, orbitRadius: 7.2, speed: 1.2, color: "#776655", angle: Math.PI * 1.5 },
    ],
  },
  {
    name: "Сатурн",
    diameter: "120 536 км",
    distance: "1 434 млн км",
    period: "29.46 лет",
    temp: "−139 °C",
    moons: "146",
    color: "#e8d090",
    radius: 2.3,
    orbitRadius: 40,
    speed: 0.034,
    gradient: ["#f0e0a0", "#c0a050"],
    hasRing: true,
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.47,
    moonsData: [
      { name: "Титан", radius: 0.3, orbitRadius: 5.5, speed: 1.5, color: "#ddaa55", angle: 0 },
      { name: "Энцелад", radius: 0.12, orbitRadius: 4.0, speed: 3.0, color: "#eeeeff", angle: Math.PI },
      { name: "Рея", radius: 0.15, orbitRadius: 6.5, speed: 1.0, color: "#bbbbcc", angle: Math.PI * 0.7 },
    ],
  },
  {
    name: "Уран",
    diameter: "51 118 км",
    distance: "2 871 млн км",
    period: "84.01 лет",
    temp: "−197 °C",
    moons: "28",
    color: "#88cccc",
    radius: 1.6,
    orbitRadius: 50,
    speed: 0.012,
    gradient: ["#a0dddd", "#558888"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 1.71,
    atmosphere: { color: "#aaddff", opacity: 0.1 },
    moonsData: [
      { name: "Титания", radius: 0.15, orbitRadius: 3.2, speed: 2.0, color: "#aabbcc", angle: 0 },
      { name: "Оберон", radius: 0.14, orbitRadius: 4.0, speed: 1.5, color: "#998877", angle: Math.PI },
    ],
  },
  {
    name: "Нептун",
    diameter: "49 528 км",
    distance: "4 495 млн км",
    period: "164.8 лет",
    temp: "−201 °C",
    moons: "16",
    color: "#3355cc",
    radius: 1.5,
    orbitRadius: 58,
    speed: 0.006,
    gradient: ["#4466dd", "#223399"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.49,
    atmosphere: { color: "#5577ff", opacity: 0.12 },
    moonsData: [
      { name: "Тритон", radius: 0.2, orbitRadius: 3.5, speed: 2.0, color: "#bbccdd", angle: 0 },
    ],
  },
];

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    raycaster: THREE.Raycaster;
    planets: PlanetData[];
    sun: THREE.Mesh;
    clock: THREE.Clock;
    comets: CometData[];
    asteroids: THREE.Points;
  } | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [infoVisible, setInfoVisible] = useState(false);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const isPlayingRef = useRef(true);
  const speedRef = useRef(1);

  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { speedRef.current = speed; }, [speed]);

  interface CometData {
    mesh: THREE.Mesh;
    tail: THREE.Points;
    angle: number;
    orbitRadius: number;
    speed: number;
    inclination: number;
    eccentricity: number;
  }

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(30, 40, 60);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 8;
    controls.maxDistance = 200;

    // Звёзды
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 6000;
    const positions = new Float32Array(starsCount * 3);
    const starColors = new Float32Array(starsCount * 3);
    for (let i = 0; i < starsCount; i++) {
      const r = 200 + Math.random() * 400;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      const colorChoice = Math.random();
      if (colorChoice < 0.7) {
        starColors[i * 3] = 0.9 + Math.random() * 0.1;
        starColors[i * 3 + 1] = 0.9 + Math.random() * 0.1;
        starColors[i * 3 + 2] = 1.0;
      } else if (colorChoice < 0.85) {
        starColors[i * 3] = 1.0;
        starColors[i * 3 + 1] = 0.8 + Math.random() * 0.2;
        starColors[i * 3 + 2] = 0.6 + Math.random() * 0.2;
      } else {
        starColors[i * 3] = 0.7 + Math.random() * 0.3;
        starColors[i * 3 + 1] = 0.8 + Math.random() * 0.2;
        starColors[i * 3 + 2] = 1.0;
      }
    }
    starsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starsGeometry.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starsMaterial = new THREE.PointsMaterial({
      size: 0.6,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
      vertexColors: true,
    });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    // Освещение
    const ambientLight = new THREE.AmbientLight(0x667788, 0.8);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xffeedd, 5, 300, 0.2);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // СОЛНЦЕ
    const sunGeometry = new THREE.SphereGeometry(3, 64, 64);
    const sunCanvas = document.createElement("canvas");
    sunCanvas.width = 512;
    sunCanvas.height = 256;
    const sunCtx = sunCanvas.getContext("2d")!;
    const sunGrad = sunCtx.createLinearGradient(0, 0, 512, 256);
    sunGrad.addColorStop(0, "#ffee55");
    sunGrad.addColorStop(0.3, "#ffcc22");
    sunGrad.addColorStop(0.6, "#ffaa00");
    sunGrad.addColorStop(1, "#ff8800");
    sunCtx.fillStyle = sunGrad;
    sunCtx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 2000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const r = Math.random() * 4 + 1;
      const alpha = Math.random() * 0.3;
      sunCtx.beginPath();
      sunCtx.arc(x, y, r, 0, Math.PI * 2);
      sunCtx.fillStyle = `rgba(255, ${150 + Math.random() * 100}, 0, ${alpha})`;
      sunCtx.fill();
    }
    const sunTexture = new THREE.CanvasTexture(sunCanvas);
    const sunMaterial = new THREE.MeshBasicMaterial({
      map: sunTexture,
      color: 0xffdd44,
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    // Свечение Солнца
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const glowCtx = glowCanvas.getContext("2d")!;
    const radGrad = glowCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    radGrad.addColorStop(0, "rgba(255, 220, 80, 0.8)");
    radGrad.addColorStop(0.2, "rgba(255, 180, 40, 0.5)");
    radGrad.addColorStop(0.5, "rgba(255, 120, 20, 0.2)");
    radGrad.addColorStop(1, "rgba(255, 60, 0, 0)");
    glowCtx.fillStyle = radGrad;
    glowCtx.fillRect(0, 0, 256, 256);
    const glowTexture = new THREE.CanvasTexture(glowCanvas);
    const glowSpriteMat = new THREE.SpriteMaterial({
      map: glowTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.9,
    });
    const sunGlowSprite = new THREE.Sprite(glowSpriteMat);
    sunGlowSprite.scale.set(20, 20, 1);
    scene.add(sunGlowSprite);

    // ПЛАНЕТЫ
    const planets: PlanetData[] = planetsData.map((data) => ({ ...data }));

    function createPlanetTexture(baseColor: string, type: string): THREE.CanvasTexture {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 256;
      const ctx = canvas.getContext("2d")!;

      if (type === "earth") {
        ctx.fillStyle = "#1a4d7a";
        ctx.fillRect(0, 0, 512, 256);
        // Континенты
        for (let i = 0; i < 50; i++) {
          ctx.beginPath();
          const x = Math.random() * 512;
          const y = 30 + Math.random() * 196;
          const w = 20 + Math.random() * 60;
          const h = 15 + Math.random() * 40;
          ctx.ellipse(x, y, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
          const green = 80 + Math.random() * 100;
          ctx.fillStyle = `rgb(${40 + Math.random() * 40}, ${green}, ${30 + Math.random() * 30})`;
          ctx.fill();
        }
        // Облака
        for (let i = 0; i < 100; i++) {
          ctx.beginPath();
          ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 20 + 5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.25})`;
          ctx.fill();
        }
        // Полярные шапки
        ctx.fillStyle = "rgba(240, 245, 255, 0.8)";
        ctx.fillRect(0, 0, 512, 20);
        ctx.fillRect(0, 236, 512, 20);
      } else if (type === "jupiter") {
        const bandColors = ["#d4a060", "#c89050", "#e0b878", "#b87838", "#ddb070", "#a06828", "#e8c088", "#c08040"];
        for (let y = 0; y < 256; y++) {
          const bandIdx = Math.floor(y / 32) % bandColors.length;
          ctx.fillStyle = bandColors[bandIdx];
          ctx.fillRect(0, y, 512, 1);
          // Турбулентность
          for (let x = 0; x < 512; x += 2) {
            if (Math.random() < 0.3) {
              ctx.fillStyle = `rgba(${180 + Math.random() * 60}, ${120 + Math.random() * 40}, ${60 + Math.random() * 30}, 0.1)`;
              ctx.fillRect(x, y, 2, 1);
            }
          }
        }
        // Большое красное пятно
        ctx.beginPath();
        ctx.ellipse(360, 150, 40, 24, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#cc5533";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(360, 150, 28, 16, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#dd6644";
        ctx.fill();
      } else if (type === "saturn") {
        const bandColors = ["#e8d090", "#d8c070", "#f0e0a0", "#c8b060", "#e0d088", "#d0c078"];
        for (let y = 0; y < 256; y++) {
          const bandIdx = Math.floor(y / 42) % bandColors.length;
          ctx.fillStyle = bandColors[bandIdx];
          ctx.fillRect(0, y, 512, 1);
        }
      } else if (type === "mars") {
        ctx.fillStyle = "#cc5533";
        ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 200; i++) {
          ctx.beginPath();
          ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 25 + 5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${100 + Math.random() * 80}, ${30 + Math.random() * 40}, ${10 + Math.random() * 20}, ${Math.random() * 0.3})`;
          ctx.fill();
        }
        // Долины и каньоны
        for (let i = 0; i < 30; i++) {
          ctx.beginPath();
          ctx.moveTo(Math.random() * 512, Math.random() * 256);
          ctx.lineTo(Math.random() * 512, Math.random() * 256);
          ctx.strokeStyle = `rgba(80, 30, 10, ${Math.random() * 0.3})`;
          ctx.lineWidth = Math.random() * 3 + 1;
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(230, 220, 210, 0.6)";
        ctx.fillRect(0, 0, 512, 15);
        ctx.fillRect(0, 241, 512, 15);
      } else if (type === "venus") {
        ctx.fillStyle = "#e0c070";
        ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 150; i++) {
          ctx.beginPath();
          ctx.ellipse(Math.random() * 512, Math.random() * 256, Math.random() * 50 + 10, Math.random() * 20 + 5, Math.random() * Math.PI, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(240, 210, ${120 + Math.random() * 60}, ${Math.random() * 0.25})`;
          ctx.fill();
        }
      } else if (type === "mercury") {
        ctx.fillStyle = "#909090";
        ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 120; i++) {
          const cx = Math.random() * 512;
          const cy = Math.random() * 256;
          const cr = Math.random() * 12 + 3;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${60 + Math.random() * 40}, ${60 + Math.random() * 40}, ${60 + Math.random() * 40}, 0.5)`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx + 1, cy + 1, cr * 0.7, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${120 + Math.random() * 40}, ${120 + Math.random() * 40}, ${120 + Math.random() * 40}, 0.3)`;
          ctx.fill();
        }
      } else if (type === "uranus") {
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, "#88cccc");
        grad.addColorStop(0.5, "#a0dddd");
        grad.addColorStop(1, "#77bbbb");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = `rgba(150, 220, 220, ${Math.random() * 0.1})`;
          ctx.fillRect(0, Math.random() * 256, 512, Math.random() * 8 + 2);
        }
      } else if (type === "neptune") {
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, "#3355cc");
        grad.addColorStop(0.5, "#4466dd");
        grad.addColorStop(1, "#2244aa");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 30; i++) {
          ctx.fillStyle = `rgba(80, 120, 230, ${Math.random() * 0.15})`;
          ctx.fillRect(0, Math.random() * 256, 512, Math.random() * 10 + 3);
        }
        ctx.beginPath();
        ctx.ellipse(200, 120, 30, 20, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(20, 30, 80, 0.4)";
        ctx.fill();
      }

      return new THREE.CanvasTexture(canvas);
    }

    const textureTypes: Record<string, string> = {
      "Меркурий": "mercury",
      "Венера": "venus",
      "Земля": "earth",
      "Марс": "mars",
      "Юпитер": "jupiter",
      "Сатурн": "saturn",
      "Уран": "uranus",
      "Нептун": "neptune",
    };

    planets.forEach((planet) => {
      const texture = createPlanetTexture(planet.color, textureTypes[planet.name] || "default");
      const geometry = new THREE.SphereGeometry(planet.radius, 64, 64);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.85,
        metalness: 0.05,
        emissive: new THREE.Color(planet.color).multiplyScalar(0.08),
        emissiveIntensity: 1.0,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { planetName: planet.name };

      // Наклон оси
      if (planet.axialTilt) {
        mesh.rotation.z = planet.axialTilt;
      }

      const angle = planet.angle || 0;
      mesh.position.x = Math.cos(angle) * planet.orbitRadius;
      mesh.position.z = Math.sin(angle) * planet.orbitRadius;
      scene.add(mesh);
      planet.mesh = mesh;

      // Атмосфера
      if (planet.atmosphere) {
        const atmosGeo = new THREE.SphereGeometry(planet.radius * 1.05, 32, 32);
        const atmosMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(planet.atmosphere.color),
          transparent: true,
          opacity: planet.atmosphere.opacity,
          side: THREE.FrontSide,
        });
        const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
        mesh.add(atmosMesh);
      }

      // Орбита
      const orbitGeometry = new THREE.BufferGeometry();
      const orbitPoints: number[] = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        orbitPoints.push(Math.cos(a) * planet.orbitRadius, 0, Math.sin(a) * planet.orbitRadius);
      }
      orbitGeometry.setAttribute("position", new THREE.Float32BufferAttribute(orbitPoints, 3));
      const orbitMaterial = new THREE.LineBasicMaterial({
        color: 0x4466aa,
        transparent: true,
        opacity: 0.2,
      });
      const orbitLine = new THREE.Line(orbitGeometry, orbitMaterial);
      scene.add(orbitLine);
      planet.orbitLine = orbitLine;

      // Кольца Сатурна
      if (planet.hasRing) {
        const ringGeo = new THREE.RingGeometry(planet.radius * 1.4, planet.radius * 2.3, 64);
        const ringCanvas = document.createElement("canvas");
        ringCanvas.width = 512;
        ringCanvas.height = 1;
        const ringCtx = ringCanvas.getContext("2d")!;
        const ringGrad = ringCtx.createLinearGradient(0, 0, 512, 0);
        ringGrad.addColorStop(0, "rgba(200, 180, 130, 0.0)");
        ringGrad.addColorStop(0.1, "rgba(200, 180, 130, 0.6)");
        ringGrad.addColorStop(0.3, "rgba(180, 160, 110, 0.8)");
        ringGrad.addColorStop(0.45, "rgba(160, 140, 100, 0.3)");
        ringGrad.addColorStop(0.55, "rgba(190, 170, 120, 0.7)");
        ringGrad.addColorStop(0.8, "rgba(170, 150, 100, 0.5)");
        ringGrad.addColorStop(1, "rgba(150, 130, 90, 0.0)");
        ringCtx.fillStyle = ringGrad;
        ringCtx.fillRect(0, 0, 512, 1);
        const ringTexture = new THREE.CanvasTexture(ringCanvas);
        const ringMat = new THREE.MeshBasicMaterial({
          map: ringTexture,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI * 0.45;
        mesh.add(ring);
      }

      // Спутники
      if (planet.moonsData) {
        planet.moonsData.forEach((moon) => {
          const moonGeo = new THREE.SphereGeometry(moon.radius, 16, 16);
          const moonMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(moon.color),
            roughness: 0.9,
            emissive: new THREE.Color(moon.color).multiplyScalar(0.05),
          });
          const moonMesh = new THREE.Mesh(moonGeo, moonMat);
          moonMesh.userData = { moonName: moon.name, parentPlanet: planet.name };
          mesh.add(moonMesh);
          moon.mesh = moonMesh;
          moon.angle = moon.angle || 0;
        });
      }
    });

    // Пояс астероидов
    const asteroidCount = 800;
    const asteroidGeo = new THREE.BufferGeometry();
    const asteroidPositions = new Float32Array(asteroidCount * 3);
    const asteroidAngles = new Float32Array(asteroidCount);
    const asteroidRadii = new Float32Array(asteroidCount);
    const asteroidSpeeds = new Float32Array(asteroidCount);

    for (let i = 0; i < asteroidCount; i++) {
      const r = 24 + Math.random() * 4;
      const a = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 1.5;
      asteroidPositions[i * 3] = Math.cos(a) * r;
      asteroidPositions[i * 3 + 1] = y;
      asteroidPositions[i * 3 + 2] = Math.sin(a) * r;
      asteroidAngles[i] = a;
      asteroidRadii[i] = r;
      asteroidSpeeds[i] = 0.1 + Math.random() * 0.15;
    }
    asteroidGeo.setAttribute("position", new THREE.BufferAttribute(asteroidPositions, 3));
    const asteroidMat = new THREE.PointsMaterial({
      color: 0x887766,
      size: 0.2,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.7,
    });
    const asteroids = new THREE.Points(asteroidGeo, asteroidMat);
    scene.add(asteroids);

    // Кометы
    const comets: CometData[] = [];
    const cometConfigs = [
      { orbitRadius: 45, speed: 0.4, inclination: 0.3, eccentricity: 0.7 },
      { orbitRadius: 55, speed: 0.25, inclination: -0.5, eccentricity: 0.8 },
      { orbitRadius: 65, speed: 0.15, inclination: 0.8, eccentricity: 0.6 },
    ];

    cometConfigs.forEach((cfg) => {
      const cometGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const cometMat = new THREE.MeshBasicMaterial({ color: 0xccddee });
      const cometMesh = new THREE.Mesh(cometGeo, cometMat);
      scene.add(cometMesh);

      const tailCount = 200;
      const tailGeo = new THREE.BufferGeometry();
      const tailPos = new Float32Array(tailCount * 3);
      for (let i = 0; i < tailCount; i++) {
        tailPos[i * 3] = 0;
        tailPos[i * 3 + 1] = 0;
        tailPos[i * 3 + 2] = 0;
      }
      tailGeo.setAttribute("position", new THREE.BufferAttribute(tailPos, 3));
      const tailMat = new THREE.PointsMaterial({
        color: 0x88ccff,
        size: 0.15,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
      });
      const tail = new THREE.Points(tailGeo, tailMat);
      scene.add(tail);

      comets.push({
        mesh: cometMesh,
        tail,
        angle: Math.random() * Math.PI * 2,
        orbitRadius: cfg.orbitRadius,
        speed: cfg.speed,
        inclination: cfg.inclination,
        eccentricity: cfg.eccentricity,
      });
    });

    const raycaster = new THREE.Raycaster();
    const clock = new THREE.Clock();

    sceneRef.current = { scene, camera, renderer, controls, raycaster, planets, sun, clock, comets, asteroids };

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (isPlayingRef.current) {
        planets.forEach((planet) => {
          if (!planet.mesh) return;
          const currentAngle = (planet.angle || 0) + delta * planet.speed * speedRef.current * 0.3;
          planet.angle = currentAngle;
          planet.mesh.position.x = Math.cos(currentAngle) * planet.orbitRadius;
          planet.mesh.position.z = Math.sin(currentAngle) * planet.orbitRadius;
          planet.mesh.rotation.y += delta * 0.5;

          if (planet.moonsData) {
            planet.moonsData.forEach((moon) => {
              if (!moon.mesh) return;
              const moonAngle = (moon.angle || 0) + delta * moon.speed * speedRef.current * 0.5;
              moon.angle = moonAngle;
              moon.mesh.position.x = Math.cos(moonAngle) * moon.orbitRadius;
              moon.mesh.position.z = Math.sin(moonAngle) * moon.orbitRadius;
              moon.mesh.position.y = Math.sin(moonAngle * 0.5) * 0.2;
            });
          }
        });

        const astPos = asteroids.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < asteroidCount; i++) {
          asteroidAngles[i] += delta * asteroidSpeeds[i] * speedRef.current * 0.1;
          astPos.array[i * 3] = Math.cos(asteroidAngles[i]) * asteroidRadii[i];
          astPos.array[i * 3 + 2] = Math.sin(asteroidAngles[i]) * asteroidRadii[i];
        }
        astPos.needsUpdate = true;

        comets.forEach((comet) => {
          comet.angle += delta * comet.speed * speedRef.current * 0.2;
          const r = comet.orbitRadius * (1 - comet.eccentricity * Math.cos(comet.angle));
          const x = Math.cos(comet.angle) * r;
          const z = Math.sin(comet.angle) * r;
          const y = Math.sin(comet.angle) * comet.inclination * r * 0.3;
          comet.mesh.position.set(x, y, z);

          const tailPositions = comet.tail.geometry.attributes.position as THREE.BufferAttribute;
          const dirFromSun = new THREE.Vector3(x, y, z).normalize();
          const tailCount2 = tailPositions.count;
          for (let i = 0; i < tailCount2; i++) {
            const t = i / tailCount2;
            const spread = t * 1.5;
            tailPositions.array[i * 3] = x + dirFromSun.x * t * 8 + (Math.random() - 0.5) * spread * 0.3;
            tailPositions.array[i * 3 + 1] = y + dirFromSun.y * t * 8 + (Math.random() - 0.5) * spread * 0.3;
            tailPositions.array[i * 3 + 2] = z + dirFromSun.z * t * 8 + (Math.random() - 0.5) * spread * 0.3;
          }
          tailPositions.needsUpdate = true;
        });
      }

      sun.rotation.y += delta * 0.1;
      const pulse = 1 + Math.sin(elapsed * 2) * 0.03;
      sunGlowSprite.scale.set(20 * pulse, 20 * pulse, 1);

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (!sceneRef.current) return;
    const { camera, raycaster, planets, renderer } = sceneRef.current;

    const rect = renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    raycaster.setFromCamera(mouse, camera);

    const meshes = planets.map((p) => p.mesh).filter((m): m is THREE.Mesh => m !== undefined);
    const intersects = raycaster.intersectObjects(meshes);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object;
      const planet = planets.find((p) => p.mesh === hitMesh);
      if (planet) {
        setSelectedPlanet(planet);
        setInfoVisible(true);
        planets.forEach((p) => {
          if (p.orbitLine) {
            (p.orbitLine.material as THREE.LineBasicMaterial).opacity = p === planet ? 0.6 : 0.15;
            (p.orbitLine.material as THREE.LineBasicMaterial).color.set(p === planet ? 0x66aaff : 0x4466aa);
          }
        });
      }
    } else {
      setSelectedPlanet(null);
      setInfoVisible(false);
      sceneRef.current.planets.forEach((p) => {
        if (p.orbitLine) {
          (p.orbitLine.material as THREE.LineBasicMaterial).opacity = 0.2;
          (p.orbitLine.material as THREE.LineBasicMaterial).color.set(0x4466aa);
        }
      });
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!sceneRef.current) return;
    const { camera, raycaster, planets, renderer } = sceneRef.current;

    const rect = renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    raycaster.setFromCamera(mouse, camera);

    const meshes = planets.map((p) => p.mesh).filter((m): m is THREE.Mesh => m !== undefined);
    const intersects = raycaster.intersectObjects(meshes);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object;
      const planet = planets.find((p) => p.mesh === hitMesh);
      if (planet) {
        setHoveredName(planet.name);
        setTooltipPos({ x: e.clientX, y: e.clientY });
        renderer.domElement.style.cursor = "pointer";
        return;
      }
    }
    setHoveredName(null);
    renderer.domElement.style.cursor = "grab";
  }, []);

  const togglePlay = () => setIsPlaying((p) => !p);

  const resetSimulation = () => {
    if (!sceneRef.current) return;
    sceneRef.current.planets.forEach((p) => {
      p.angle = Math.random() * Math.PI * 2;
    });
    setSelectedPlanet(null);
    setInfoVisible(false);
    setSpeed(1);
    setIsPlaying(true);
  };

  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSpeed(parseFloat(e.target.value));
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      <div
        ref={containerRef}
        className="absolute inset-0"
        onClick={handleClick}
        onMouseMove={handleMouseMove}
      />

      <div className="absolute top-5 left-5 z-50 pointer-events-none">
        <h1 className="text-2xl font-light tracking-[0.2em] bg-gradient-to-r from-white via-blue-200 to-blue-400 bg-clip-text text-transparent">
          СОЛНЕЧНАЯ СИСТЕМА
        </h1>
        <p className="text-xs text-blue-200/40 mt-1">
          3D модель • Вращайте камеру • Нажмите на планету
        </p>
      </div>

      {hoveredName && (
        <div
          className="fixed z-[200] pointer-events-none bg-[#0a0f28]/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-blue-400/30 text-xs text-blue-100 whitespace-nowrap"
          style={{ left: tooltipPos.x + 15, top: tooltipPos.y - 10 }}
        >
          {hoveredName}
        </div>
      )}

      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-[#0a0f28]/85 backdrop-blur-xl px-6 py-3 rounded-full border border-blue-400/20 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <button
          onClick={togglePlay}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border cursor-pointer ${
            isPlaying
              ? "bg-blue-500/20 border-blue-400/40 shadow-[0_0_15px_rgba(60,100,255,0.3)]"
              : "bg-blue-500/10 border-blue-400/30"
          } hover:bg-blue-500/40 hover:border-blue-400/70 text-white`}
        >
          <span>{isPlaying ? "⏸" : "▶"}</span>
          <span>{isPlaying ? "Пауза" : "Старт"}</span>
        </button>
        <button
          onClick={resetSimulation}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border bg-blue-500/10 border-blue-400/30 hover:bg-blue-500/40 hover:border-blue-400/70 text-white cursor-pointer"
        >
          ↺ Сброс
        </button>
        <div className="flex items-center gap-2">
          <label className="text-xs text-blue-200/60 whitespace-nowrap">Скорость:</label>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={speed}
            onChange={handleSpeedChange}
            className="w-24 h-1 appearance-none bg-blue-400/30 rounded-full outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-400 [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <span className="text-xs text-blue-400 font-bold min-w-[35px] text-center">{speed.toFixed(1)}x</span>
        </div>
      </div>

      {selectedPlanet && infoVisible && (
        <div className="absolute top-5 right-5 w-80 z-50 animate-slideIn">
          <div className="relative bg-gradient-to-br from-[#0a1628]/95 via-[#0f1f3a]/95 to-[#0a1628]/95 backdrop-blur-2xl rounded-3xl border border-blue-400/30 shadow-[0_20px_60px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.1)] overflow-hidden">
            {/* Декоративный градиент сверху */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />
            
            <button
              onClick={() => {
                setInfoVisible(false);
                setSelectedPlanet(null);
                if (sceneRef.current) {
                  sceneRef.current.planets.forEach((p) => {
                    if (p.orbitLine) {
                      (p.orbitLine.material as THREE.LineBasicMaterial).opacity = 0.2;
                      (p.orbitLine.material as THREE.LineBasicMaterial).color.set(0x4466aa);
                    }
                  });
                }
              }}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-blue-200/60 hover:text-white transition-all cursor-pointer z-10"
            >
              ✕
            </button>

            <div className="p-6 pt-5">
              {/* Планета */}
              <div className="relative mb-5">
                <div
                  className="w-20 h-20 rounded-full mx-auto shadow-[0_0_40px_rgba(255,255,255,0.15)] relative overflow-hidden"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${selectedPlanet.gradient[0]}, ${selectedPlanet.gradient[1]})`,
                  }}
                >
                  {/* Блик */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent rounded-full" />
                  {selectedPlanet.hasRing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-[140%] h-[30%] border-2 border-amber-200/40 rounded-full rotate-[-20deg]" />
                    </div>
                  )}
                </div>
                {/* Свечение под планетой */}
                <div
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-4 rounded-full blur-md opacity-30"
                  style={{ background: selectedPlanet.color }}
                />
              </div>

              {/* Название */}
              <h2 className="text-center text-2xl font-bold mb-6 bg-gradient-to-r from-blue-300 via-blue-100 to-blue-300 bg-clip-text text-transparent tracking-wide">
                {selectedPlanet.name}
              </h2>

              {/* Информация */}
              <div className="space-y-2.5">
                <InfoRow icon="⌀" label="Диаметр" value={selectedPlanet.diameter} />
                <InfoRow icon="☉" label="Расстояние от Солнца" value={selectedPlanet.distance} />
                <InfoRow icon="◷" label="Орбитальный период" value={selectedPlanet.period} />
                <InfoRow icon="🌡" label="Температура" value={selectedPlanet.temp} />
                <InfoRow icon="☾" label="Спутники" value={selectedPlanet.moons} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="absolute bottom-20 left-5 z-50 pointer-events-none">
        <div className="text-[10px] text-blue-200/30 space-y-0.5">
          <p>🖱 ЛКМ — вращение камеры</p>
          <p>🖱 Колёсико — масштаб</p>
          <p>🖱 ПКМ — перемещение</p>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-900/20 to-blue-800/10 rounded-xl border border-blue-400/10 hover:border-blue-400/20 transition-all group">
      <div className="text-lg opacity-70 group-hover:opacity-100 transition-opacity w-6 text-center">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] text-blue-300/50 uppercase tracking-wider font-medium">
          {label}
        </div>
        <div className="text-sm font-semibold text-blue-50 mt-0.5 truncate">
          {value}
        </div>
      </div>
    </div>
  );
}
