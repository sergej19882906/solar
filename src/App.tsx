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

// Упрощённый шум Перлина
function noise2D(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function fbm(x: number, y: number, octaves: number): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * noise2D(x * frequency, y * frequency);
    amplitude *= 0.5;
    frequency *= 2.0;
  }
  return value;
}

function smoothNoise(x: number, y: number, scale: number): number {
  const nx = x / scale;
  const ny = y / scale;
  const x0 = Math.floor(nx);
  const y0 = Math.floor(ny);
  const fx = nx - x0;
  const fy = ny - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n00 = noise2D(x0, y0);
  const n10 = noise2D(x0 + 1, y0);
  const n01 = noise2D(x0, y0 + 1);
  const n11 = noise2D(x0 + 1, y0 + 1);
  const nx0 = n00 * (1 - sx) + n10 * sx;
  const nx1 = n01 * (1 - sx) + n11 * sx;
  return nx0 * (1 - sy) + nx1 * sy;
}

function multiNoise(x: number, y: number, octaves: number, baseScale: number): number {
  let val = 0;
  let amp = 1;
  let scale = baseScale;
  let totalAmp = 0;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x, y, scale);
    totalAmp += amp;
    amp *= 0.5;
    scale *= 0.5;
  }
  return val / totalAmp;
}

const planetsData: PlanetData[] = [
  {
    name: "Меркурий",
    diameter: "4 879 км",
    distance: "57.9 млн км",
    period: "88 дней",
    temp: "от −173 до +427 °C",
    moons: "0",
    color: "#8c7e6d",
    radius: 0.38,
    orbitRadius: 8,
    speed: 4.15,
    gradient: ["#a89888", "#5a4e42"],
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
    color: "#c8a050",
    radius: 0.95,
    orbitRadius: 12,
    speed: 1.62,
    gradient: ["#dab868", "#a07830"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 3.1,
    atmosphere: { color: "#ffcc66", opacity: 0.25 },
  },
  {
    name: "Земля",
    diameter: "12 756 км",
    distance: "149.6 млн км",
    period: "365.25 дней",
    temp: "от −89 до +57 °C",
    moons: "1",
    color: "#2266aa",
    radius: 1.0,
    orbitRadius: 16,
    speed: 1.0,
    gradient: ["#4488cc", "#1a4477"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.41,
    atmosphere: { color: "#88bbff", opacity: 0.12 },
    moonsData: [
      { name: "Луна", radius: 0.27, orbitRadius: 2.0, speed: 3.5, color: "#aaaaaa", angle: 0 },
    ],
  },
  {
    name: "Марс",
    diameter: "6 792 км",
    distance: "227.9 млн км",
    period: "687 дней",
    temp: "от −87 до −5 °C",
    moons: "2",
    color: "#b54422",
    radius: 0.53,
    orbitRadius: 21,
    speed: 0.53,
    gradient: ["#cc5533", "#882211"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.44,
    atmosphere: { color: "#dd8866", opacity: 0.06 },
    moonsData: [
      { name: "Фобос", radius: 0.1, orbitRadius: 1.2, speed: 5.0, color: "#887766", angle: 0 },
      { name: "Деймос", radius: 0.07, orbitRadius: 1.6, speed: 3.0, color: "#776655", angle: Math.PI },
    ],
  },
  {
    name: "Юпитер",
    diameter: "142 984 км",
    distance: "778.5 млн км",
    period: "11.86 лет",
    temp: "−108 °C",
    moons: "95",
    color: "#c49555",
    radius: 2.8,
    orbitRadius: 30,
    speed: 0.084,
    gradient: ["#d4a565", "#a07030"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.05,
    moonsData: [
      { name: "Ио", radius: 0.22, orbitRadius: 4.2, speed: 4.0, color: "#ccbb33", angle: 0 },
      { name: "Европа", radius: 0.2, orbitRadius: 5.0, speed: 3.0, color: "#ccbbaa", angle: Math.PI * 0.5 },
      { name: "Ганимед", radius: 0.28, orbitRadius: 6.0, speed: 2.0, color: "#998877", angle: Math.PI },
      { name: "Каллисто", radius: 0.25, orbitRadius: 7.2, speed: 1.2, color: "#665544", angle: Math.PI * 1.5 },
    ],
  },
  {
    name: "Сатурн",
    diameter: "120 536 км",
    distance: "1 434 млн км",
    period: "29.46 лет",
    temp: "−139 °C",
    moons: "146",
    color: "#d4b870",
    radius: 2.3,
    orbitRadius: 40,
    speed: 0.034,
    gradient: ["#e0c880", "#b09040"],
    hasRing: true,
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.47,
    moonsData: [
      { name: "Титан", radius: 0.3, orbitRadius: 5.5, speed: 1.5, color: "#cc9944", angle: 0 },
      { name: "Энцелад", radius: 0.12, orbitRadius: 4.0, speed: 3.0, color: "#ddeeff", angle: Math.PI },
      { name: "Рея", radius: 0.15, orbitRadius: 6.5, speed: 1.0, color: "#aabbcc", angle: Math.PI * 0.7 },
    ],
  },
  {
    name: "Уран",
    diameter: "51 118 км",
    distance: "2 871 млн км",
    period: "84.01 лет",
    temp: "−197 °C",
    moons: "28",
    color: "#66aaaa",
    radius: 1.6,
    orbitRadius: 50,
    speed: 0.012,
    gradient: ["#88cccc", "#448888"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 1.71,
    atmosphere: { color: "#88cccc", opacity: 0.08 },
    moonsData: [
      { name: "Титания", radius: 0.15, orbitRadius: 3.2, speed: 2.0, color: "#99aabb", angle: 0 },
      { name: "Оберон", radius: 0.14, orbitRadius: 4.0, speed: 1.5, color: "#887766", angle: Math.PI },
    ],
  },
  {
    name: "Нептун",
    diameter: "49 528 км",
    distance: "4 495 млн км",
    period: "164.8 лет",
    temp: "−201 °C",
    moons: "16",
    color: "#3344bb",
    radius: 1.5,
    orbitRadius: 58,
    speed: 0.006,
    gradient: ["#4455cc", "#222288"],
    angle: Math.random() * Math.PI * 2,
    axialTilt: 0.49,
    atmosphere: { color: "#4466dd", opacity: 0.1 },
    moonsData: [
      { name: "Тритон", radius: 0.2, orbitRadius: 3.5, speed: 2.0, color: "#aabbcc", angle: 0 },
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
    asteroids: THREE.Group;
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

  // === Процедурные текстуры планет (фотореалистичные) ===

  function createSunTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Базовый градиент
    const grad = ctx.createLinearGradient(0, 0, 1024, 512);
    grad.addColorStop(0, "#ffee44");
    grad.addColorStop(0.3, "#ffcc00");
    grad.addColorStop(0.6, "#ff9900");
    grad.addColorStop(1, "#ff6600");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Гранулы (конвективные ячейки)
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      const r = Math.random() * 6 + 2;
      const bright = Math.random();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (bright > 0.5) {
        ctx.fillStyle = `rgba(255, 240, 100, ${Math.random() * 0.4})`;
      } else {
        ctx.fillStyle = `rgba(200, 100, 0, ${Math.random() * 0.3})`;
      }
      ctx.fill();
    }

    // Солнечные пятна
    for (let i = 0; i < 5; i++) {
      const x = 200 + Math.random() * 600;
      const y = 150 + Math.random() * 200;
      const r = Math.random() * 20 + 10;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(80, 30, 0, 0.6)");
      g.addColorStop(0.5, "rgba(120, 50, 0, 0.3)");
      g.addColorStop(1, "rgba(200, 100, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    return new THREE.CanvasTexture(c);
  }

  function createMercuryTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Базовый серый цвет с вариациями
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 1024; x += 4) {
        const n = multiNoise(x, y, 5, 80);
        const base = 100 + n * 80;
        ctx.fillStyle = `rgb(${base + 10}, ${base + 5}, ${base})`;
        ctx.fillRect(x, y, 4, 1);
      }
    }

    // Кратеры разных размеров
    for (let i = 0; i < 300; i++) {
      const cx = Math.random() * 1024;
      const cy = Math.random() * 512;
      const cr = Math.random() * 20 + 3;

      // Тень кратера
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(50, 45, 40, ${0.3 + Math.random() * 0.3})`;
      ctx.fill();

      // Ободок (светлее)
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(160, 150, 140, ${0.3 + Math.random() * 0.2})`;
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.stroke();

      // Центральная горка для больших кратеров
      if (cr > 10) {
        ctx.beginPath();
        ctx.arc(cx + 1, cy + 1, cr * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(140, 135, 125, 0.4)`;
        ctx.fill();
      }
    }

    // Лучевые кратеры (как Тихо)
    for (let i = 0; i < 5; i++) {
      const cx = Math.random() * 1024;
      const cy = Math.random() * 512;
      const cr = Math.random() * 8 + 4;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(180, 175, 165, 0.5)";
      ctx.fill();
      // Лучи
      for (let j = 0; j < 12; j++) {
        const angle = (j / 12) * Math.PI * 2;
        const len = 30 + Math.random() * 50;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
        ctx.strokeStyle = "rgba(180, 175, 165, 0.15)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    return new THREE.CanvasTexture(c);
  }

  function createVenusTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Базовый жёлто-оранжевый
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 1024; x += 2) {
        const n1 = multiNoise(x, y, 4, 120);
        const n2 = multiNoise(x + 500, y + 300, 3, 60);
        const r = 190 + n1 * 50 + n2 * 20;
        const g = 150 + n1 * 40 + n2 * 15;
        const b = 60 + n1 * 30;
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(x, y, 2, 1);
      }
    }

    // Облачные полосы
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      const y = Math.random() * 512;
      ctx.moveTo(0, y);
      for (let x = 0; x < 1024; x += 20) {
        ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 15 + (Math.random() - 0.5) * 8);
      }
      ctx.strokeStyle = `rgba(220, 180, 80, ${Math.random() * 0.15})`;
      ctx.lineWidth = Math.random() * 8 + 3;
      ctx.stroke();
    }

    return new THREE.CanvasTexture(c);
  }

  function createEarthTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Океан
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 1024; x += 2) {
        const n = multiNoise(x, y, 3, 200);
        const depth = 0.5 + n * 0.3;
        const r = 15 + depth * 20;
        const g = 40 + depth * 50;
        const b = 120 + depth * 80;
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(x, y, 2, 1);
      }
    }

    // Континенты (используем шум для создания форм)
    const continents = [
      // Евразия
      { cx: 650, cy: 160, rx: 200, ry: 80 },
      { cx: 550, cy: 180, rx: 100, ry: 60 },
      // Африка
      { cx: 530, cy: 280, rx: 60, ry: 100 },
      // Северная Америка
      { cx: 250, cy: 150, rx: 100, ry: 80 },
      // Южная Америка
      { cx: 310, cy: 320, rx: 50, ry: 90 },
      // Австралия
      { cx: 820, cy: 330, rx: 55, ry: 35 },
      // Антарктида
      { cx: 512, cy: 480, rx: 300, ry: 30 },
      // Гренландия
      { cx: 350, cy: 80, rx: 35, ry: 25 },
      // Индия
      { cx: 680, cy: 250, rx: 30, ry: 40 },
      // Юго-Восточная Азия
      { cx: 760, cy: 240, rx: 40, ry: 30 },
    ];

    continents.forEach(cont => {
      for (let y = cont.cy - cont.ry - 20; y < cont.cy + cont.ry + 20; y++) {
        for (let x = cont.cx - cont.rx - 20; x < cont.cx + cont.rx + 20; x++) {
          const dx = (x - cont.cx) / cont.rx;
          const dy = (y - cont.cy) / cont.ry;
          const dist = dx * dx + dy * dy;
          const n = multiNoise(x, y, 4, 40);
          if (dist < 0.8 + n * 0.5) {
            // Цвет суши зависит от широты
            const lat = Math.abs(y - 256) / 256;
            let r: number, g: number, b: number;
            if (lat > 0.85) {
              // Снег/лёд
              r = 230 + Math.random() * 20;
              g = 235 + Math.random() * 15;
              b = 240 + Math.random() * 10;
            } else if (lat > 0.6) {
              // Тундра/тайга
              r = 60 + n * 30;
              g = 80 + n * 40;
              b = 40 + n * 20;
            } else if (lat < 0.15 && cont.cy > 200 && cont.cy < 350) {
              // Пустыни (Африка, Австралия)
              r = 180 + n * 40;
              g = 150 + n * 30;
              b = 80 + n * 20;
            } else {
              // Умеренная зелень
              r = 40 + n * 40;
              g = 90 + n * 60;
              b = 30 + n * 20;
            }
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    });

    // Горы (более светлые области на континентах)
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * 1024;
      const y = 100 + Math.random() * 300;
      const n = multiNoise(x, y, 3, 30);
      if (n > 0.6) {
        ctx.beginPath();
        ctx.arc(x, y, Math.random() * 5 + 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(120, 100, 70, ${Math.random() * 0.3})`;
        ctx.fill();
      }
    }

    // Облака
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      const w = Math.random() * 40 + 10;
      const h = Math.random() * 15 + 5;
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.25 + 0.05})`;
      ctx.fill();
    }

    // Полярные шапки
    const poleGrad1 = ctx.createLinearGradient(0, 0, 0, 40);
    poleGrad1.addColorStop(0, "rgba(240, 245, 255, 0.9)");
    poleGrad1.addColorStop(1, "rgba(240, 245, 255, 0)");
    ctx.fillStyle = poleGrad1;
    ctx.fillRect(0, 0, 1024, 40);

    const poleGrad2 = ctx.createLinearGradient(0, 472, 0, 512);
    poleGrad2.addColorStop(0, "rgba(240, 245, 255, 0)");
    poleGrad2.addColorStop(1, "rgba(240, 245, 255, 0.9)");
    ctx.fillStyle = poleGrad2;
    ctx.fillRect(0, 472, 1024, 40);

    return new THREE.CanvasTexture(c);
  }

  function createMarsTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Базовая красная поверхность
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 1024; x += 2) {
        const n1 = multiNoise(x, y, 5, 100);
        const n2 = multiNoise(x + 200, y + 100, 3, 50);
        const r = 160 + n1 * 60 + n2 * 20;
        const g = 70 + n1 * 40 + n2 * 10;
        const b = 30 + n1 * 20;
        ctx.fillStyle = `rgb(${Math.min(r, 220)}, ${Math.min(g, 130)}, ${Math.min(b, 70)})`;
        ctx.fillRect(x, y, 2, 1);
      }
    }

    // Тёмные области (как Сидртис Мајор)
    const darkRegions = [
      { cx: 300, cy: 200, r: 80 },
      { cx: 600, cy: 250, r: 100 },
      { cx: 800, cy: 180, r: 70 },
      { cx: 150, cy: 300, r: 60 },
    ];
    darkRegions.forEach(reg => {
      const g = ctx.createRadialGradient(reg.cx, reg.cy, 0, reg.cx, reg.cy, reg.r);
      g.addColorStop(0, "rgba(80, 40, 20, 0.4)");
      g.addColorStop(0.7, "rgba(100, 50, 25, 0.2)");
      g.addColorStop(1, "rgba(100, 50, 25, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(reg.cx, reg.cy, reg.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Долина Маринер (огромный каньон)
    ctx.beginPath();
    ctx.moveTo(350, 240);
    for (let x = 350; x < 600; x += 5) {
      ctx.lineTo(x, 240 + Math.sin(x * 0.03) * 8 + (Math.random() - 0.5) * 4);
    }
    ctx.strokeStyle = "rgba(60, 25, 10, 0.5)";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = "rgba(90, 40, 15, 0.3)";
    ctx.lineWidth = 12;
    ctx.stroke();

    // Олимп (вулкан)
    const olympus = ctx.createRadialGradient(280, 160, 0, 280, 160, 30);
    olympus.addColorStop(0, "rgba(180, 120, 70, 0.5)");
    olympus.addColorStop(0.5, "rgba(150, 90, 50, 0.3)");
    olympus.addColorStop(1, "rgba(150, 90, 50, 0)");
    ctx.fillStyle = olympus;
    ctx.beginPath();
    ctx.arc(280, 160, 30, 0, Math.PI * 2);
    ctx.fill();

    // Кратеры
    for (let i = 0; i < 80; i++) {
      const cx = Math.random() * 1024;
      const cy = Math.random() * 512;
      const cr = Math.random() * 10 + 2;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(100, 50, 25, ${0.2 + Math.random() * 0.2})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(180, 120, 70, 0.2)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Полярные шапки (CO2 + водный лёд)
    const pole1 = ctx.createLinearGradient(0, 0, 0, 35);
    pole1.addColorStop(0, "rgba(230, 220, 210, 0.8)");
    pole1.addColorStop(1, "rgba(230, 220, 210, 0)");
    ctx.fillStyle = pole1;
    ctx.fillRect(0, 0, 1024, 35);

    const pole2 = ctx.createLinearGradient(0, 477, 0, 512);
    pole2.addColorStop(0, "rgba(230, 220, 210, 0)");
    pole2.addColorStop(1, "rgba(230, 220, 210, 0.7)");
    ctx.fillStyle = pole2;
    ctx.fillRect(0, 477, 1024, 35);

    return new THREE.CanvasTexture(c);
  }

  function createJupiterTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Полосы Юпитера
    const bands = [
      { y: 0, h: 40, color: [200, 180, 140] },
      { y: 40, h: 30, color: [170, 130, 80] },
      { y: 70, h: 50, color: [220, 195, 150] },
      { y: 120, h: 35, color: [160, 110, 60] },
      { y: 155, h: 45, color: [210, 180, 130] },
      { y: 200, h: 30, color: [180, 140, 90] },
      { y: 230, h: 55, color: [225, 200, 155] },
      { y: 285, h: 35, color: [165, 120, 70] },
      { y: 320, h: 45, color: [215, 185, 140] },
      { y: 365, h: 30, color: [175, 135, 85] },
      { y: 395, h: 50, color: [220, 195, 150] },
      { y: 445, h: 35, color: [160, 115, 65] },
      { y: 480, h: 32, color: [200, 175, 135] },
    ];

    bands.forEach(band => {
      for (let y = band.y; y < band.y + band.h; y++) {
        for (let x = 0; x < 1024; x += 2) {
          const n = multiNoise(x, y, 4, 80);
          const turbulence = multiNoise(x + 100, y * 2, 3, 40) * 15;
          const r = band.color[0] + n * 30 + turbulence;
          const g = band.color[1] + n * 25 + turbulence * 0.7;
          const b = band.color[2] + n * 15 + turbulence * 0.3;
          ctx.fillStyle = `rgb(${Math.min(r, 255)}, ${Math.min(g, 255)}, ${Math.min(b, 255)})`;
          ctx.fillRect(x, y, 2, 1);
        }
      }
    });

    // Турбулентность на границах полос
    for (let i = 0; i < 500; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      const w = Math.random() * 20 + 5;
      const h = Math.random() * 3 + 1;
      ctx.fillStyle = `rgba(${180 + Math.random() * 50}, ${130 + Math.random() * 40}, ${70 + Math.random() * 30}, ${Math.random() * 0.2})`;
      ctx.fillRect(x, y, w, h);
    }

    // Большое Красное Пятно
    const grsX = 650, grsY = 280;
    // Внешний контур
    ctx.beginPath();
    ctx.ellipse(grsX, grsY, 50, 30, 0, 0, Math.PI * 2);
    const grsGrad = ctx.createRadialGradient(grsX, grsY, 0, grsX, grsY, 50);
    grsGrad.addColorStop(0, "rgba(180, 60, 30, 0.8)");
    grsGrad.addColorStop(0.4, "rgba(200, 80, 40, 0.6)");
    grsGrad.addColorStop(0.7, "rgba(190, 100, 60, 0.4)");
    grsGrad.addColorStop(1, "rgba(180, 120, 80, 0)");
    ctx.fillStyle = grsGrad;
    ctx.fill();

    // Вихрь внутри
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2;
      const r = 10 + i * 1.2;
      ctx.beginPath();
      ctx.ellipse(grsX + Math.cos(angle) * r * 0.3, grsY + Math.sin(angle) * r * 0.2, 8, 3, angle, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${160 + Math.random() * 40}, ${50 + Math.random() * 30}, ${20 + Math.random() * 20}, 0.3)`;
      ctx.fill();
    }

    return new THREE.CanvasTexture(c);
  }

  function createSaturnTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Полосы Сатурна (более мягкие чем у Юпитера)
    for (let y = 0; y < 512; y++) {
      const bandPhase = Math.sin(y * 0.04) * 0.5 + 0.5;
      for (let x = 0; x < 1024; x += 2) {
        const n = multiNoise(x, y, 3, 100);
        const r = 200 + bandPhase * 30 + n * 20;
        const g = 175 + bandPhase * 25 + n * 15;
        const b = 110 + bandPhase * 20 + n * 10;
        ctx.fillStyle = `rgb(${Math.min(r, 240)}, ${Math.min(g, 220)}, ${Math.min(b, 160)})`;
        ctx.fillRect(x, y, 2, 1);
      }
    }

    // Лёгкая турбулентность
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      ctx.fillStyle = `rgba(220, 200, 140, ${Math.random() * 0.1})`;
      ctx.fillRect(x, y, Math.random() * 30 + 10, Math.random() * 2 + 1);
    }

    return new THREE.CanvasTexture(c);
  }

  function createUranusTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Равномерный голубовато-зелёный
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 1024; x += 2) {
        const n = multiNoise(x, y, 3, 150);
        const lat = Math.abs(y - 256) / 256;
        const r = 120 + n * 20 + lat * 15;
        const g = 190 + n * 20 - lat * 10;
        const b = 195 + n * 15 - lat * 5;
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(x, y, 2, 1);
      }
    }

    // Тонкие полосы
    for (let i = 0; i < 20; i++) {
      const y = Math.random() * 512;
      ctx.fillStyle = `rgba(150, 210, 215, ${Math.random() * 0.1})`;
      ctx.fillRect(0, y, 1024, Math.random() * 6 + 2);
    }

    // Полярное сияние (едва заметное)
    const pole = ctx.createRadialGradient(512, 0, 0, 512, 0, 150);
    pole.addColorStop(0, "rgba(150, 200, 220, 0.15)");
    pole.addColorStop(1, "rgba(150, 200, 220, 0)");
    ctx.fillStyle = pole;
    ctx.fillRect(0, 0, 1024, 150);

    return new THREE.CanvasTexture(c);
  }

  function createNeptuneTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d")!;

    // Глубокий синий
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 1024; x += 2) {
        const n = multiNoise(x, y, 4, 120);
        const lat = Math.abs(y - 256) / 256;
        const r = 30 + n * 25 + lat * 10;
        const g = 50 + n * 35 + lat * 15;
        const b = 160 + n * 50 - lat * 20;
        ctx.fillStyle = `rgb(${r}, ${g}, ${Math.min(b, 230)})`;
        ctx.fillRect(x, y, 2, 1);
      }
    }

    // Полосы
    for (let i = 0; i < 25; i++) {
      const y = Math.random() * 512;
      ctx.fillStyle = `rgba(60, 90, 200, ${Math.random() * 0.15})`;
      ctx.fillRect(0, y, 1024, Math.random() * 8 + 3);
    }

    // Большое Тёмное Пятно
    const spotX = 400, spotY = 220;
    const spotGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, 40);
    spotGrad.addColorStop(0, "rgba(15, 20, 80, 0.6)");
    spotGrad.addColorStop(0.5, "rgba(25, 35, 120, 0.3)");
    spotGrad.addColorStop(1, "rgba(30, 40, 140, 0)");
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 45, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Яркие облака (метановые)
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * 1024;
      const y = 150 + Math.random() * 200;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.random() * 20 + 5, Math.random() * 5 + 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180, 200, 255, ${Math.random() * 0.2 + 0.05})`;
      ctx.fill();
    }

    return new THREE.CanvasTexture(c);
  }

  function createMoonTexture(baseColor: string): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    const ctx = c.getContext("2d")!;
    const col = new THREE.Color(baseColor);
    const r = Math.floor(col.r * 255);
    const g = Math.floor(col.g * 255);
    const b = Math.floor(col.b * 255);

    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 256; x += 2) {
        const n = multiNoise(x, y, 3, 30);
        ctx.fillStyle = `rgb(${r * (0.7 + n * 0.5)}, ${g * (0.7 + n * 0.5)}, ${b * (0.7 + n * 0.5)})`;
        ctx.fillRect(x, y, 2, 1);
      }
    }
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 5 + 1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r * 0.5}, ${g * 0.5}, ${b * 0.5}, 0.3)`;
      ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function createRingTexture(): THREE.CanvasTexture {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 64;
    const ctx = c.getContext("2d")!;

    // Детализированные кольца Сатурна с щелями
    for (let x = 0; x < 1024; x++) {
      const t = x / 1024;
      let alpha = 0;
      let r = 200, g = 180, b = 140;

      // Кольцо D (внутреннее, тусклое)
      if (t > 0.05 && t < 0.15) {
        alpha = 0.2 + Math.random() * 0.1;
        r = 150; g = 135; b = 100;
      }
      // Кольцо C (креповое)
      if (t > 0.15 && t < 0.3) {
        alpha = 0.35 + Math.random() * 0.1;
        r = 160; g = 145; b = 110;
      }
      // Кольцо B (самое яркое)
      if (t > 0.32 && t < 0.55) {
        alpha = 0.7 + Math.random() * 0.15;
        r = 210; g = 195; b = 155;
      }
      // Щель Кассини
      if (t > 0.55 && t < 0.6) {
        alpha = 0.05;
      }
      // Кольцо A
      if (t > 0.6 && t < 0.8) {
        alpha = 0.5 + Math.random() * 0.15;
        r = 190; g = 175; b = 135;
      }
      // Щель Энке
      if (t > 0.72 && t < 0.73) {
        alpha = 0.1;
      }
      // Кольцо F (тонкое внешнее)
      if (t > 0.82 && t < 0.85) {
        alpha = 0.3;
        r = 170; g = 155; b = 120;
      }

      for (let y = 0; y < 64; y++) {
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    return new THREE.CanvasTexture(c);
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
    const starsCount = 8000;
    const positions = new Float32Array(starsCount * 3);
    const starColors = new Float32Array(starsCount * 3);
    for (let i = 0; i < starsCount; i++) {
      const r = 200 + Math.random() * 500;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      const cc = Math.random();
      if (cc < 0.6) { starColors[i * 3] = 1; starColors[i * 3 + 1] = 1; starColors[i * 3 + 2] = 1; }
      else if (cc < 0.75) { starColors[i * 3] = 1; starColors[i * 3 + 1] = 0.9; starColors[i * 3 + 2] = 0.7; }
      else if (cc < 0.9) { starColors[i * 3] = 0.7; starColors[i * 3 + 1] = 0.8; starColors[i * 3 + 2] = 1; }
      else { starColors[i * 3] = 1; starColors[i * 3 + 1] = 0.6; starColors[i * 3 + 2] = 0.5; }
    }
    starsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starsGeometry.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starsMaterial = new THREE.PointsMaterial({ size: 0.5, sizeAttenuation: true, transparent: true, opacity: 0.9, vertexColors: true });
    scene.add(new THREE.Points(starsGeometry, starsMaterial));

    // Освещение
    scene.add(new THREE.AmbientLight(0x555566, 0.6));
    const sunLight = new THREE.PointLight(0xffeedd, 5, 300, 0.2);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // СОЛНЦЕ
    const sunTexture = createSunTexture();
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(3, 64, 64),
      new THREE.MeshBasicMaterial({ map: sunTexture })
    );
    scene.add(sun);

    // Свечение
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 256; glowCanvas.height = 256;
    const glowCtx = glowCanvas.getContext("2d")!;
    const radGrad = glowCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    radGrad.addColorStop(0, "rgba(255, 220, 80, 0.8)");
    radGrad.addColorStop(0.2, "rgba(255, 180, 40, 0.5)");
    radGrad.addColorStop(0.5, "rgba(255, 120, 20, 0.2)");
    radGrad.addColorStop(1, "rgba(255, 60, 0, 0)");
    glowCtx.fillStyle = radGrad;
    glowCtx.fillRect(0, 0, 256, 256);
    const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(glowCanvas),
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.9,
    }));
    glowSprite.scale.set(22, 22, 1);
    scene.add(glowSprite);

    // ПЛАНЕТЫ
    const planets: PlanetData[] = planetsData.map((d) => ({ ...d }));

    const textureMap: Record<string, () => THREE.CanvasTexture> = {
      "Меркурий": createMercuryTexture,
      "Венера": createVenusTexture,
      "Земля": createEarthTexture,
      "Марс": createMarsTexture,
      "Юпитер": createJupiterTexture,
      "Сатурн": createSaturnTexture,
      "Уран": createUranusTexture,
      "Нептун": createNeptuneTexture,
    };

    planets.forEach((planet) => {
      const texFn = textureMap[planet.name];
      const texture = texFn ? texFn() : null;

      const geometry = new THREE.SphereGeometry(planet.radius, 64, 64);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.9,
        metalness: 0.05,
        emissive: new THREE.Color(planet.color).multiplyScalar(0.05),
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { planetName: planet.name };

      if (planet.axialTilt) mesh.rotation.z = planet.axialTilt;

      const angle = planet.angle || 0;
      mesh.position.x = Math.cos(angle) * planet.orbitRadius;
      mesh.position.z = Math.sin(angle) * planet.orbitRadius;
      scene.add(mesh);
      planet.mesh = mesh;

      // Атмосфера
      if (planet.atmosphere) {
        const atmosGeo = new THREE.SphereGeometry(planet.radius * 1.04, 32, 32);
        const atmosMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(planet.atmosphere.color),
          transparent: true,
          opacity: planet.atmosphere.opacity,
          side: THREE.FrontSide,
        });
        mesh.add(new THREE.Mesh(atmosGeo, atmosMat));
      }

      // Орбита
      const orbitGeo = new THREE.BufferGeometry();
      const orbitPts: number[] = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        orbitPts.push(Math.cos(a) * planet.orbitRadius, 0, Math.sin(a) * planet.orbitRadius);
      }
      orbitGeo.setAttribute("position", new THREE.Float32BufferAttribute(orbitPts, 3));
      const orbitLine = new THREE.Line(orbitGeo, new THREE.LineBasicMaterial({ color: 0x4466aa, transparent: true, opacity: 0.2 }));
      scene.add(orbitLine);
      planet.orbitLine = orbitLine;

      // Кольца Сатурна
      if (planet.hasRing) {
        const ringGeo = new THREE.RingGeometry(planet.radius * 1.3, planet.radius * 2.5, 128);
        // Исправляем UV для кольца
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        const v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v3.fromBufferAttribute(pos, i);
          const dist = v3.length();
          const innerR = planet.radius * 1.3;
          const outerR = planet.radius * 2.5;
          uv.setXY(i, (dist - innerR) / (outerR - innerR), 0.5);
        }
        const ringTex = createRingTexture();
        const ringMat = new THREE.MeshBasicMaterial({
          map: ringTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI * 0.45;
        mesh.add(ring);
      }

      // Спутники
      if (planet.moonsData) {
        planet.moonsData.forEach((moon) => {
          const moonTex = createMoonTexture(moon.color);
          const moonGeo = new THREE.SphereGeometry(moon.radius, 16, 16);
          const moonMat = new THREE.MeshStandardMaterial({
            map: moonTex,
            roughness: 0.95,
            emissive: new THREE.Color(moon.color).multiplyScalar(0.03),
          });
          const moonMesh = new THREE.Mesh(moonGeo, moonMat);
          moonMesh.userData = { moonName: moon.name, parentPlanet: planet.name };
          mesh.add(moonMesh);
          moon.mesh = moonMesh;
          moon.angle = moon.angle || 0;
        });
      }
    });

    // ===== ПОЯС АСТЕРОИДОВ (реалистичные формы) =====
    const asteroidGroup = new THREE.Group();
    const asteroidCount = 500;
    const asteroidData: { mesh: THREE.Mesh; angle: number; radius: number; speed: number; yOffset: number; rotSpeed: { x: number; y: number; z: number } }[] = [];

    for (let i = 0; i < asteroidCount; i++) {
      const r = 24 + Math.random() * 4;
      const a = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 1.5;
      const size = 0.05 + Math.random() * 0.15;

      // Неправильная форма — деформированный икосаэдр
      const geo = new THREE.IcosahedronGeometry(size, 0);
      const posAttr = geo.attributes.position;
      for (let j = 0; j < posAttr.count; j++) {
        const vx = posAttr.getX(j);
        const vy = posAttr.getY(j);
        const vz = posAttr.getZ(j);
        const deform = 0.6 + Math.random() * 0.8;
        posAttr.setXYZ(j, vx * deform, vy * deform, vz * deform);
      }
      geo.computeVertexNormals();

      const shade = 0.3 + Math.random() * 0.4;
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(shade, shade * 0.9, shade * 0.8),
        roughness: 0.95,
        metalness: 0.1,
        flatShading: true,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      asteroidGroup.add(mesh);

      asteroidData.push({
        mesh,
        angle: a,
        radius: r,
        speed: 0.05 + Math.random() * 0.1,
        yOffset: y,
        rotSpeed: { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 2 },
      });
    }
    scene.add(asteroidGroup);

    // ===== КОМЕТЫ =====
    const comets: CometData[] = [];
    const cometConfigs = [
      { orbitRadius: 45, speed: 0.4, inclination: 0.3, eccentricity: 0.7 },
      { orbitRadius: 55, speed: 0.25, inclination: -0.5, eccentricity: 0.8 },
      { orbitRadius: 65, speed: 0.15, inclination: 0.8, eccentricity: 0.6 },
    ];

    cometConfigs.forEach((cfg) => {
      const cometGeo = new THREE.SphereGeometry(0.15, 8, 8);
      const cometMat = new THREE.MeshBasicMaterial({ color: 0xeeeeff });
      const cometMesh = new THREE.Mesh(cometGeo, cometMat);
      scene.add(cometMesh);

      // Кома (свечение вокруг ядра)
      const comaCanvas = document.createElement("canvas");
      comaCanvas.width = 64; comaCanvas.height = 64;
      const comaCtx = comaCanvas.getContext("2d")!;
      const comaGrad = comaCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      comaGrad.addColorStop(0, "rgba(200, 220, 255, 0.8)");
      comaGrad.addColorStop(0.3, "rgba(150, 200, 255, 0.4)");
      comaGrad.addColorStop(1, "rgba(100, 150, 255, 0)");
      comaCtx.fillStyle = comaGrad;
      comaCtx.fillRect(0, 0, 64, 64);
      const comaSprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(comaCanvas),
        transparent: true,
        blending: THREE.AdditiveBlending,
      }));
      comaSprite.scale.set(1.5, 1.5, 1);
      cometMesh.add(comaSprite);

      const tailCount = 300;
      const tailGeo = new THREE.BufferGeometry();
      const tailPos = new Float32Array(tailCount * 3);
      tailGeo.setAttribute("position", new THREE.BufferAttribute(tailPos, 3));
      const tail = new THREE.Points(tailGeo, new THREE.PointsMaterial({
        color: 0x88ccff,
        size: 0.12,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
      }));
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

    sceneRef.current = { scene, camera, renderer, controls, raycaster, planets, sun, clock, comets, asteroids: asteroidGroup };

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
          planet.mesh.rotation.y += delta * 0.3;

          if (planet.moonsData) {
            planet.moonsData.forEach((moon) => {
              if (!moon.mesh) return;
              const moonAngle = (moon.angle || 0) + delta * moon.speed * speedRef.current * 0.5;
              moon.angle = moonAngle;
              moon.mesh.position.x = Math.cos(moonAngle) * moon.orbitRadius;
              moon.mesh.position.z = Math.sin(moonAngle) * moon.orbitRadius;
              moon.mesh.position.y = Math.sin(moonAngle * 0.5) * 0.15;
            });
          }
        });

        // Астероиды
        asteroidData.forEach((ast) => {
          ast.angle += delta * ast.speed * speedRef.current * 0.1;
          ast.mesh.position.x = Math.cos(ast.angle) * ast.radius;
          ast.mesh.position.z = Math.sin(ast.angle) * ast.radius;
          ast.mesh.rotation.x += delta * ast.rotSpeed.x;
          ast.mesh.rotation.y += delta * ast.rotSpeed.y;
        });

        // Кометы
        comets.forEach((comet) => {
          comet.angle += delta * comet.speed * speedRef.current * 0.2;
          const r = comet.orbitRadius * (1 - comet.eccentricity * Math.cos(comet.angle));
          const x = Math.cos(comet.angle) * r;
          const z = Math.sin(comet.angle) * r;
          const y = Math.sin(comet.angle) * comet.inclination * r * 0.3;
          comet.mesh.position.set(x, y, z);

          const tailPositions = comet.tail.geometry.attributes.position as THREE.BufferAttribute;
          const dirFromSun = new THREE.Vector3(x, y, z).normalize();
          const tc = tailPositions.count;
          for (let i = 0; i < tc; i++) {
            const t = i / tc;
            const spread = t * 1.2;
            tailPositions.array[i * 3] = x + dirFromSun.x * t * 10 + (Math.random() - 0.5) * spread * 0.2;
            tailPositions.array[i * 3 + 1] = y + dirFromSun.y * t * 10 + (Math.random() - 0.5) * spread * 0.2;
            tailPositions.array[i * 3 + 2] = z + dirFromSun.z * t * 10 + (Math.random() - 0.5) * spread * 0.2;
          }
          tailPositions.needsUpdate = true;
        });
      }

      sun.rotation.y += delta * 0.05;
      const pulse = 1 + Math.sin(elapsed * 2) * 0.02;
      glowSprite.scale.set(22 * pulse, 22 * pulse, 1);

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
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
      const planet = planets.find((p) => p.mesh === intersects[0].object);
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
      const planet = planets.find((p) => p.mesh === intersects[0].object);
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
    sceneRef.current.planets.forEach((p) => { p.angle = Math.random() * Math.PI * 2; });
    setSelectedPlanet(null);
    setInfoVisible(false);
    setSpeed(1);
    setIsPlaying(true);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      <div ref={containerRef} className="absolute inset-0" onClick={handleClick} onMouseMove={handleMouseMove} />

      <div className="absolute top-5 left-5 z-50 pointer-events-none">
        <h1 className="text-2xl font-light tracking-[0.2em] bg-gradient-to-r from-white via-blue-200 to-blue-400 bg-clip-text text-transparent">
          СОЛНЕЧНАЯ СИСТЕМА
        </h1>
        <p className="text-xs text-blue-200/40 mt-1">3D модель • Вращайте камеру • Нажмите на планету</p>
      </div>

      {hoveredName && (
        <div className="fixed z-[200] pointer-events-none bg-[#0a0f28]/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-blue-400/30 text-xs text-blue-100 whitespace-nowrap"
          style={{ left: tooltipPos.x + 15, top: tooltipPos.y - 10 }}>
          {hoveredName}
        </div>
      )}

      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-[#0a0f28]/85 backdrop-blur-xl px-6 py-3 rounded-full border border-blue-400/20 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <button onClick={togglePlay}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border cursor-pointer ${isPlaying ? "bg-blue-500/20 border-blue-400/40 shadow-[0_0_15px_rgba(60,100,255,0.3)]" : "bg-blue-500/10 border-blue-400/30"} hover:bg-blue-500/40 hover:border-blue-400/70 text-white`}>
          <span>{isPlaying ? "⏸" : "▶"}</span>
          <span>{isPlaying ? "Пауза" : "Старт"}</span>
        </button>
        <button onClick={resetSimulation}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border bg-blue-500/10 border-blue-400/30 hover:bg-blue-500/40 hover:border-blue-400/70 text-white cursor-pointer">
          ↺ Сброс
        </button>
        <div className="flex items-center gap-2">
          <label className="text-xs text-blue-200/60 whitespace-nowrap">Скорость:</label>
          <input type="range" min="0.1" max="10" step="0.1" value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-24 h-1 appearance-none bg-blue-400/30 rounded-full outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-400 [&::-webkit-slider-thumb]:cursor-pointer" />
          <span className="text-xs text-blue-400 font-bold min-w-[35px] text-center">{speed.toFixed(1)}x</span>
        </div>
      </div>

      {selectedPlanet && infoVisible && (
        <div className="absolute top-5 right-5 w-80 z-50 animate-slideIn">
          <div className="relative bg-gradient-to-br from-[#0a1628]/95 via-[#0f1f3a]/95 to-[#0a1628]/95 backdrop-blur-2xl rounded-3xl border border-blue-400/30 shadow-[0_20px_60px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.1)] overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />
            <button onClick={() => { setInfoVisible(false); setSelectedPlanet(null); }}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-blue-200/60 hover:text-white transition-all cursor-pointer z-10">✕</button>
            <div className="p-6 pt-5">
              <div className="relative mb-5">
                <div className="w-20 h-20 rounded-full mx-auto shadow-[0_0_40px_rgba(255,255,255,0.15)] relative overflow-hidden"
                  style={{ background: `radial-gradient(circle at 30% 30%, ${selectedPlanet.gradient[0]}, ${selectedPlanet.gradient[1]})` }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent rounded-full" />
                  {selectedPlanet.hasRing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-[140%] h-[30%] border-2 border-amber-200/40 rounded-full rotate-[-20deg]" />
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-4 rounded-full blur-md opacity-30" style={{ background: selectedPlanet.color }} />
              </div>
              <h2 className="text-center text-2xl font-bold mb-6 bg-gradient-to-r from-blue-300 via-blue-100 to-blue-300 bg-clip-text text-transparent tracking-wide">{selectedPlanet.name}</h2>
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
      <div className="text-lg opacity-70 group-hover:opacity-100 transition-opacity w-6 text-center">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] text-blue-300/50 uppercase tracking-wider font-medium">{label}</div>
        <div className="text-sm font-semibold text-blue-50 mt-0.5 truncate">{value}</div>
      </div>
    </div>
  );
}
