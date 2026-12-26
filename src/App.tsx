import { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// ===== Данные о планетах =====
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
    moonsData: [
      { name: "Тритон", radius: 0.2, orbitRadius: 3.5, speed: 2.0, color: "#bbccdd", angle: 0 },
    ],
  },
];

// ===== Компонент =====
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

  // Кометы
  interface CometData {
    mesh: THREE.Mesh;
    tail: THREE.Points;
    angle: number;
    orbitRadius: number;
    speed: number;
    inclination: number;
    eccentricity: number;
  }

  // Инициализация Three.js
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Сцена
    const scene = new THREE.Scene();

    // Камера
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(30, 40, 60);
    camera.lookAt(0, 0, 0);

    // Рендерер
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Управление камерой
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 8;
    controls.maxDistance = 200;

    // Звёздный фон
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
      // Разноцветные звёзды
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
    const ambientLight = new THREE.AmbientLight(0x8899bb, 1.5);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xffeecc, 4, 300, 0.3);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0xaabbdd, 0x333344, 0.6);
    scene.add(hemiLight);

    // ===== СОЛНЦЕ =====
    const sunGeometry = new THREE.SphereGeometry(3, 64, 64);
    // Процедурная текстура Солнца через canvas
    const sunCanvas = document.createElement("canvas");
    sunCanvas.width = 512;
    sunCanvas.height = 256;
    const sunCtx = sunCanvas.getContext("2d")!;
    // Базовый цвет
    const sunGrad = sunCtx.createLinearGradient(0, 0, 512, 256);
    sunGrad.addColorStop(0, "#ffee55");
    sunGrad.addColorStop(0.3, "#ffcc22");
    sunGrad.addColorStop(0.6, "#ffaa00");
    sunGrad.addColorStop(1, "#ff8800");
    sunCtx.fillStyle = sunGrad;
    sunCtx.fillRect(0, 0, 512, 256);
    // Шум/детали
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

    // Свечение Солнца (спрайт)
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

    // ===== ПЛАНЕТЫ =====
    const planets: PlanetData[] = planetsData.map((data) => ({ ...data }));

    // Функция создания процедурной текстуры планеты
    function createPlanetTexture(baseColor: string, type: string): THREE.CanvasTexture {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 128;
      const ctx = canvas.getContext("2d")!;

      const base = new THREE.Color(baseColor);

      if (type === "earth") {
        // Земля — океаны и континенты
        ctx.fillStyle = "#2255aa";
        ctx.fillRect(0, 0, 256, 128);
        // Континенты
        for (let i = 0; i < 30; i++) {
          ctx.beginPath();
          const x = Math.random() * 256;
          const y = 20 + Math.random() * 88;
          const w = 10 + Math.random() * 40;
          const h = 8 + Math.random() * 25;
          ctx.ellipse(x, y, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
          ctx.fillStyle = `rgb(${40 + Math.random() * 60}, ${100 + Math.random() * 80}, ${30 + Math.random() * 40})`;
          ctx.fill();
        }
        // Облака
        for (let i = 0; i < 50; i++) {
          ctx.beginPath();
          ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 12 + 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.3})`;
          ctx.fill();
        }
        // Полярные шапки
        ctx.fillStyle = "rgba(240, 245, 255, 0.7)";
        ctx.fillRect(0, 0, 256, 10);
        ctx.fillRect(0, 118, 256, 10);
      } else if (type === "jupiter") {
        // Юпитер — полосы
        const bandColors = ["#d4a060", "#c89050", "#e0b878", "#b87838", "#ddb070", "#a06828", "#e8c088"];
        for (let y = 0; y < 128; y++) {
          const bandIdx = Math.floor(y / 18) % bandColors.length;
          ctx.fillStyle = bandColors[bandIdx];
          ctx.fillRect(0, y, 256, 1);
        }
        // Большое красное пятно
        ctx.beginPath();
        ctx.ellipse(180, 75, 20, 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#cc5533";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(180, 75, 14, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#dd6644";
        ctx.fill();
      } else if (type === "saturn") {
        // Сатурн — полосы (более мягкие)
        const bandColors = ["#e8d090", "#d8c070", "#f0e0a0", "#c8b060", "#e0d088"];
        for (let y = 0; y < 128; y++) {
          const bandIdx = Math.floor(y / 25) % bandColors.length;
          ctx.fillStyle = bandColors[bandIdx];
          ctx.fillRect(0, y, 256, 1);
        }
      } else if (type === "mars") {
        // Марс — красная поверхность с деталями
        ctx.fillStyle = "#cc5533";
        ctx.fillRect(0, 0, 256, 128);
        for (let i = 0; i < 100; i++) {
          ctx.beginPath();
          ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 15 + 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${100 + Math.random() * 80}, ${30 + Math.random() * 40}, ${10 + Math.random() * 20}, ${Math.random() * 0.4})`;
          ctx.fill();
        }
        // Полярная шапка
        ctx.fillStyle = "rgba(230, 220, 210, 0.5)";
        ctx.fillRect(0, 0, 256, 8);
      } else if (type === "venus") {
        // Венера — облачная
        ctx.fillStyle = "#e0c070";
        ctx.fillRect(0, 0, 256, 128);
        for (let i = 0; i < 80; i++) {
          ctx.beginPath();
          ctx.ellipse(Math.random() * 256, Math.random() * 128, Math.random() * 30 + 5, Math.random() * 10 + 3, Math.random() * Math.PI, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(240, 210, ${120 + Math.random() * 60}, ${Math.random() * 0.3})`;
          ctx.fill();
        }
      } else if (type === "mercury") {
        // Меркурий — кратеры
        ctx.fillStyle = "#909090";
        ctx.fillRect(0, 0, 256, 128);
        for (let i = 0; i < 60; i++) {
          const cx = Math.random() * 256;
          const cy = Math.random() * 128;
          const cr = Math.random() * 8 + 2;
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
        // Уран — голубовато-зелёный
        const grad = ctx.createLinearGradient(0, 0, 0, 128);
        grad.addColorStop(0, "#88cccc");
        grad.addColorStop(0.5, "#a0dddd");
        grad.addColorStop(1, "#77bbbb");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 128);
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = `rgba(150, 220, 220, ${Math.random() * 0.15})`;
          ctx.fillRect(0, Math.random() * 128, 256, Math.random() * 5 + 1);
        }
      } else if (type === "neptune") {
        // Нептун — тёмно-синий
        const grad = ctx.createLinearGradient(0, 0, 0, 128);
        grad.addColorStop(0, "#3355cc");
        grad.addColorStop(0.5, "#4466dd");
        grad.addColorStop(1, "#2244aa");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 128);
        // Полосы
        for (let i = 0; i < 15; i++) {
          ctx.fillStyle = `rgba(80, 120, 230, ${Math.random() * 0.2})`;
          ctx.fillRect(0, Math.random() * 128, 256, Math.random() * 6 + 2);
        }
        // Тёмное пятно
        ctx.beginPath();
        ctx.ellipse(100, 60, 15, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(20, 30, 80, 0.4)";
        ctx.fill();
      } else {
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 256, 128);
      }

      return new THREE.CanvasTexture(canvas);
    }

    // Типы текстур для планет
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
      const geometry = new THREE.SphereGeometry(planet.radius, 32, 32);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.8,
        metalness: 0.1,
        emissive: new THREE.Color(planet.color).multiplyScalar(0.15),
        emissiveIntensity: 1.0,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { planetName: planet.name };

      const angle = planet.angle || 0;
      mesh.position.x = Math.cos(angle) * planet.orbitRadius;
      mesh.position.z = Math.sin(angle) * planet.orbitRadius;
      scene.add(mesh);
      planet.mesh = mesh;

      // Орбитальная линия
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
        // Текстура кольца
        const ringCanvas = document.createElement("canvas");
        ringCanvas.width = 256;
        ringCanvas.height = 1;
        const ringCtx = ringCanvas.getContext("2d")!;
        const ringGrad = ringCtx.createLinearGradient(0, 0, 256, 0);
        ringGrad.addColorStop(0, "rgba(200, 180, 130, 0.0)");
        ringGrad.addColorStop(0.1, "rgba(200, 180, 130, 0.6)");
        ringGrad.addColorStop(0.3, "rgba(180, 160, 110, 0.8)");
        ringGrad.addColorStop(0.45, "rgba(160, 140, 100, 0.3)");
        ringGrad.addColorStop(0.55, "rgba(190, 170, 120, 0.7)");
        ringGrad.addColorStop(0.8, "rgba(170, 150, 100, 0.5)");
        ringGrad.addColorStop(1, "rgba(150, 130, 90, 0.0)");
        ringCtx.fillStyle = ringGrad;
        ringCtx.fillRect(0, 0, 256, 1);
        const ringTexture = new THREE.CanvasTexture(ringCanvas);

        const ringMat = new THREE.MeshBasicMaterial({
          map: ringTexture,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.8,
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
            emissive: new THREE.Color(moon.color).multiplyScalar(0.1),
          });
          const moonMesh = new THREE.Mesh(moonGeo, moonMat);
          moonMesh.userData = { moonName: moon.name, parentPlanet: planet.name };
          mesh.add(moonMesh);
          moon.mesh = moonMesh;
          moon.angle = moon.angle || 0;
        });
      }
    });

    // ===== ПОЯС АСТЕРОИДОВ =====
    const asteroidCount = 800;
    const asteroidGeo = new THREE.BufferGeometry();
    const asteroidPositions = new Float32Array(asteroidCount * 3);
    const asteroidSizes = new Float32Array(asteroidCount);
    const asteroidAngles = new Float32Array(asteroidCount);
    const asteroidRadii = new Float32Array(asteroidCount);
    const asteroidSpeeds = new Float32Array(asteroidCount);
    const asteroidYOffsets = new Float32Array(asteroidCount);

    for (let i = 0; i < asteroidCount; i++) {
      const r = 24 + Math.random() * 4; // Между Марсом (21) и Юпитером (30)
      const a = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 1.5;
      asteroidPositions[i * 3] = Math.cos(a) * r;
      asteroidPositions[i * 3 + 1] = y;
      asteroidPositions[i * 3 + 2] = Math.sin(a) * r;
      asteroidSizes[i] = Math.random() * 0.3 + 0.1;
      asteroidAngles[i] = a;
      asteroidRadii[i] = r;
      asteroidSpeeds[i] = 0.1 + Math.random() * 0.15;
      asteroidYOffsets[i] = y;
    }
    asteroidGeo.setAttribute("position", new THREE.BufferAttribute(asteroidPositions, 3));
    asteroidGeo.setAttribute("size", new THREE.BufferAttribute(asteroidSizes, 1));
    const asteroidMat = new THREE.PointsMaterial({
      color: 0x887766,
      size: 0.2,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.7,
    });
    const asteroids = new THREE.Points(asteroidGeo, asteroidMat);
    scene.add(asteroids);

    // ===== КОМЕТЫ =====
    const comets: CometData[] = [];
    const cometConfigs = [
      { orbitRadius: 45, speed: 0.4, inclination: 0.3, eccentricity: 0.7 },
      { orbitRadius: 55, speed: 0.25, inclination: -0.5, eccentricity: 0.8 },
      { orbitRadius: 65, speed: 0.15, inclination: 0.8, eccentricity: 0.6 },
    ];

    cometConfigs.forEach((cfg) => {
      // Ядро кометы
      const cometGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const cometMat = new THREE.MeshBasicMaterial({ color: 0xccddee });
      const cometMesh = new THREE.Mesh(cometGeo, cometMat);
      scene.add(cometMesh);

      // Хвост кометы (частицы)
      const tailCount = 200;
      const tailGeo = new THREE.BufferGeometry();
      const tailPos = new Float32Array(tailCount * 3);
      const tailOpacities = new Float32Array(tailCount);
      for (let i = 0; i < tailCount; i++) {
        tailPos[i * 3] = 0;
        tailPos[i * 3 + 1] = 0;
        tailPos[i * 3 + 2] = 0;
        tailOpacities[i] = 1 - i / tailCount;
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

    // ===== АНИМАЦИЯ =====
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (isPlayingRef.current) {
        // Планеты
        planets.forEach((planet) => {
          if (!planet.mesh) return;
          const currentAngle = (planet.angle || 0) + delta * planet.speed * speedRef.current * 0.3;
          planet.angle = currentAngle;
          planet.mesh.position.x = Math.cos(currentAngle) * planet.orbitRadius;
          planet.mesh.position.z = Math.sin(currentAngle) * planet.orbitRadius;
          planet.mesh.rotation.y += delta * 0.5;

          // Спутники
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

        // Астероиды
        const astPos = asteroids.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < asteroidCount; i++) {
          asteroidAngles[i] += delta * asteroidSpeeds[i] * speedRef.current * 0.1;
          astPos.array[i * 3] = Math.cos(asteroidAngles[i]) * asteroidRadii[i];
          astPos.array[i * 3 + 2] = Math.sin(asteroidAngles[i]) * asteroidRadii[i];
        }
        astPos.needsUpdate = true;

        // Кометы
        comets.forEach((comet) => {
          comet.angle += delta * comet.speed * speedRef.current * 0.2;
          // Эллиптическая орбита
          const r = comet.orbitRadius * (1 - comet.eccentricity * Math.cos(comet.angle));
          const x = Math.cos(comet.angle) * r;
          const z = Math.sin(comet.angle) * r;
          const y = Math.sin(comet.angle) * comet.inclination * r * 0.3;
          comet.mesh.position.set(x, y, z);

          // Обновление хвоста — хвост направлен от Солнца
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

      // Вращение Солнца
      sun.rotation.y += delta * 0.1;

      // Пульсация свечения
      const pulse = 1 + Math.sin(elapsed * 2) * 0.03;
      sunGlowSprite.scale.set(20 * pulse, 20 * pulse, 1);

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Ресайз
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

  // Обработка клика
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

  // Обработка наведения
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

      {/* Заголовок */}
      <div className="absolute top-5 left-5 z-50 pointer-events-none">
        <h1 className="text-2xl font-light tracking-[0.2em] bg-gradient-to-r from-white via-blue-200 to-blue-400 bg-clip-text text-transparent">
          СОЛНЕЧНАЯ СИСТЕМА
        </h1>
        <p className="text-xs text-blue-200/40 mt-1">
          3D модель • Вращайте камеру • Нажмите на планету
        </p>
      </div>

      {/* Тултип */}
      {hoveredName && (
        <div
          className="fixed z-[200] pointer-events-none bg-[#0a0f28]/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-blue-400/30 text-xs text-blue-100 whitespace-nowrap"
          style={{ left: tooltipPos.x + 15, top: tooltipPos.y - 10 }}
        >
          {hoveredName}
        </div>
      )}

      {/* Панель управления */}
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

      {/* Информационная панель */}
      <div
        className={`absolute top-5 right-5 w-80 bg-[#0a0f28]/90 backdrop-blur-2xl rounded-2xl border border-blue-400/20 p-6 z-50 shadow-[0_15px_50px_rgba(0,0,0,0.5)] transition-transform duration-400 ease-out ${
          infoVisible ? "translate-x-0" : "translate-x-[400px]"
        }`}
      >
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
          className="absolute top-3 right-4 text-blue-200/50 text-xl hover:text-white transition-colors bg-transparent border-none cursor-pointer"
        >
          ✕
        </button>

        {selectedPlanet && (
          <>
            <div
              className="w-16 h-16 rounded-full mx-auto mb-4 shadow-[0_0_25px_rgba(255,255,255,0.2)]"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${selectedPlanet.gradient[0]}, ${selectedPlanet.gradient[1]})`,
              }}
            />
            <h2 className="text-center text-2xl mb-5 bg-gradient-to-r from-blue-400 to-blue-200 bg-clip-text text-transparent font-semibold">
              {selectedPlanet.name}
            </h2>
            <div className="grid gap-3">
              <InfoItem label="Диаметр" value={selectedPlanet.diameter} />
              <InfoItem label="Расстояние от Солнца" value={selectedPlanet.distance} />
              <InfoItem label="Орбитальный период" value={selectedPlanet.period} />
              <InfoItem label="Температура поверхности" value={selectedPlanet.temp} />
              <InfoItem label="Количество спутников" value={selectedPlanet.moons} />
            </div>
          </>
        )}
      </div>

      {/* Подсказки управления */}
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

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center px-3.5 py-2.5 bg-blue-900/20 rounded-xl border border-blue-400/10">
      <span className="text-[11px] text-blue-200/50 uppercase tracking-wide">{label}</span>
      <span className="text-sm font-semibold text-blue-100">{value}</span>
    </div>
  );
}
