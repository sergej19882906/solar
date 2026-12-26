import { useRef, useEffect, useState, useCallback } from "react";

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
  currentX?: number;
  currentY?: number;
}

const planetsData: PlanetData[] = [
  {
    name: "Меркурий",
    diameter: "4 879 км",
    distance: "57.9 млн км",
    period: "88 дней",
    temp: "от −173 до +427 °C",
    moons: "0",
    color: "#b5b5b5",
    radius: 3,
    orbitRadius: 60,
    speed: 4.15,
    gradient: ["#b5b5b5", "#8a8a8a"],
  },
  {
    name: "Венера",
    diameter: "12 104 км",
    distance: "108.2 млн км",
    period: "225 дней",
    temp: "+462 °C",
    moons: "0",
    color: "#e8c56d",
    radius: 5,
    orbitRadius: 90,
    speed: 1.62,
    gradient: ["#e8c56d", "#c4943a"],
  },
  {
    name: "Земля",
    diameter: "12 756 км",
    distance: "149.6 млн км",
    period: "365.25 дней",
    temp: "от −89 до +57 °C",
    moons: "1",
    color: "#4a90d9",
    radius: 5.5,
    orbitRadius: 125,
    speed: 1.0,
    gradient: ["#4a90d9", "#2d6b3f"],
  },
  {
    name: "Марс",
    diameter: "6 792 км",
    distance: "227.9 млн км",
    period: "687 дней",
    temp: "от −87 до −5 °C",
    moons: "2",
    color: "#d45a3a",
    radius: 4,
    orbitRadius: 165,
    speed: 0.53,
    gradient: ["#d45a3a", "#a03020"],
  },
  {
    name: "Юпитер",
    diameter: "142 984 км",
    distance: "778.5 млн км",
    period: "11.86 лет",
    temp: "−108 °C",
    moons: "95",
    color: "#d4a574",
    radius: 14,
    orbitRadius: 220,
    speed: 0.084,
    gradient: ["#d4a574", "#c47a3a"],
  },
  {
    name: "Сатурн",
    diameter: "120 536 км",
    distance: "1 434 млн км",
    period: "29.46 лет",
    temp: "−139 °C",
    moons: "146",
    color: "#e8d5a0",
    radius: 12,
    orbitRadius: 285,
    speed: 0.034,
    gradient: ["#e8d5a0", "#c4a050"],
    hasRing: true,
  },
  {
    name: "Уран",
    diameter: "51 118 км",
    distance: "2 871 млн км",
    period: "84.01 лет",
    temp: "−197 °C",
    moons: "28",
    color: "#7ec8c8",
    radius: 8,
    orbitRadius: 345,
    speed: 0.012,
    gradient: ["#7ec8c8", "#4a9898"],
  },
  {
    name: "Нептун",
    diameter: "49 528 км",
    distance: "4 495 млн км",
    period: "164.8 лет",
    temp: "−201 °C",
    moons: "16",
    color: "#4466dd",
    radius: 7.5,
    orbitRadius: 400,
    speed: 0.006,
    gradient: ["#4466dd", "#2244aa"],
  },
];

// ===== Утилиты =====
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : "255, 255, 255";
}

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
}

function generateStars(width: number, height: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < 350; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.8 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
    });
  }
  return stars;
}

// ===== Компонент =====
export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);
  const isPlayingRef = useRef(true);
  const speedRef = useRef(1);
  const starsRef = useRef<Star[]>([]);
  const planetsRef = useRef<PlanetData[]>(planetsData.map((p) => ({ ...p })));

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetData | null>(null);
  const [infoVisible, setInfoVisible] = useState(false);
  const [center, setCenter] = useState({ x: 0, y: 0 });
  const [scaleVal, setScaleVal] = useState(1);

  const hoveredRef = useRef<PlanetData | null>(null);
  const selectedRef = useRef<PlanetData | null>(null);

  // Синхронизация refs
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    hoveredRef.current = hoveredPlanet;
  }, [hoveredPlanet]);

  useEffect(() => {
    selectedRef.current = selectedPlanet;
  }, [selectedPlanet]);

  // Отрисовка
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const cx = center.x;
      const cy = center.y;
      const sc = scaleVal;
      const t = timeRef.current;

      ctx.clearRect(0, 0, width, height);

      // Фон
      const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, width * 0.7);
      bgGrad.addColorStop(0, "#0a0a2e");
      bgGrad.addColorStop(0.5, "#050520");
      bgGrad.addColorStop(1, "#000008");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Звёзды
      starsRef.current.forEach((star) => {
        const twinkle = Math.sin(t * star.twinkleSpeed * 60) * 0.3 + 0.7;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 220, 255, ${star.opacity * twinkle})`;
        ctx.fill();
      });

      // Орбиты
      planetsRef.current.forEach((planet) => {
        ctx.beginPath();
        ctx.arc(cx, cy, planet.orbitRadius * sc, 0, Math.PI * 2);
        const isSelected = selectedRef.current?.name === planet.name;
        ctx.strokeStyle = isSelected
          ? "rgba(100, 150, 255, 0.3)"
          : "rgba(100, 150, 255, 0.08)";
        ctx.lineWidth = isSelected ? 1.5 : 0.5;
        ctx.stroke();
      });

      // Солнце — свечение
      const glowRadius = 45 * sc;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius * 2.5);
      glow.addColorStop(0, "rgba(255, 200, 50, 0.3)");
      glow.addColorStop(0.3, "rgba(255, 150, 30, 0.15)");
      glow.addColorStop(0.7, "rgba(255, 100, 0, 0.05)");
      glow.addColorStop(1, "rgba(255, 50, 0, 0)");
      ctx.beginPath();
      ctx.arc(cx, cy, glowRadius * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // Солнце
      const sunRadius = 25 * sc;
      const sunGrad = ctx.createRadialGradient(
        cx - sunRadius * 0.3,
        cy - sunRadius * 0.3,
        0,
        cx,
        cy,
        sunRadius
      );
      sunGrad.addColorStop(0, "#fff8e0");
      sunGrad.addColorStop(0.3, "#ffdd44");
      sunGrad.addColorStop(0.7, "#ffaa00");
      sunGrad.addColorStop(1, "#ff6600");
      ctx.beginPath();
      ctx.arc(cx, cy, sunRadius, 0, Math.PI * 2);
      ctx.fillStyle = sunGrad;
      ctx.fill();

      // Корона
      ctx.beginPath();
      ctx.arc(cx, cy, sunRadius + 3 * sc, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 200, 50, 0.4)";
      ctx.lineWidth = 2 * sc;
      ctx.stroke();

      // Планеты
      planetsRef.current.forEach((planet) => {
        const angle = t * planet.speed * 0.02;
        const x = cx + Math.cos(angle) * planet.orbitRadius * sc;
        const y = cy + Math.sin(angle) * planet.orbitRadius * sc;

        planet.currentX = x;
        planet.currentY = y;

        const r = planet.radius * sc;
        const isHovered = hoveredRef.current?.name === planet.name;
        const isSelected = selectedRef.current?.name === planet.name;

        // Свечение при наведении/выделении
        if (isHovered || isSelected) {
          ctx.beginPath();
          ctx.arc(x, y, r + 6 * sc, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${hexToRgb(planet.color)}, 0.3)`;
          ctx.fill();
        }

        // Планета
        const planetGrad = ctx.createRadialGradient(
          x - r * 0.3,
          y - r * 0.3,
          0,
          x,
          y,
          r
        );
        planetGrad.addColorStop(0, planet.gradient[0]);
        planetGrad.addColorStop(1, planet.gradient[1]);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = planetGrad;
        ctx.fill();

        // Кольцо Сатурна
        if (planet.hasRing) {
          ctx.beginPath();
          ctx.ellipse(x, y, r * 2, r * 0.5, -0.3, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(210, 190, 140, 0.6)";
          ctx.lineWidth = 2.5 * sc;
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(x, y, r * 1.6, r * 0.4, -0.3, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(190, 170, 120, 0.4)";
          ctx.lineWidth = 1.5 * sc;
          ctx.stroke();
        }

        // Название при наведении
        if (isHovered) {
          ctx.font = `${Math.max(12 * sc, 11)}px 'Segoe UI', sans-serif`;
          ctx.fillStyle = "rgba(200, 220, 255, 0.9)";
          ctx.textAlign = "center";
          ctx.fillText(planet.name, x, y - r - 10 * sc);
        }
      });
    },
    [center, scaleVal]
  );

  // Анимационный цикл
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (isPlayingRef.current) {
        timeRef.current += dt * speedRef.current;
      }

      draw(ctx, canvas.width, canvas.height);
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animRef.current);
    };
  }, [draw]);

  // Ресайз
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      setCenter({ x: canvas.width / 2, y: canvas.height / 2 });
      const minDim = Math.min(canvas.width, canvas.height);
      setScaleVal(minDim / 900);
      starsRef.current = generateStars(canvas.width, canvas.height);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Клик
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let clicked: PlanetData | null = null;
      let minDist = Infinity;

      planetsRef.current.forEach((planet) => {
        if (planet.currentX === undefined || planet.currentY === undefined) return;
        const dx = mx - planet.currentX;
        const dy = my - planet.currentY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const hitRadius = Math.max(planet.radius * scaleVal + 10, 15);

        if (dist < hitRadius && dist < minDist) {
          minDist = dist;
          clicked = planet;
        }
      });

      if (clicked) {
        setSelectedPlanet(clicked);
        setInfoVisible(true);
      } else {
        setSelectedPlanet(null);
        setInfoVisible(false);
      }
    },
    [scaleVal]
  );

  // Наведение мыши
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let found: PlanetData | null = null;

      planetsRef.current.forEach((planet) => {
        if (planet.currentX === undefined || planet.currentY === undefined) return;
        const dx = mx - planet.currentX;
        const dy = my - planet.currentY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const hitRadius = Math.max(planet.radius * scaleVal + 10, 15);

        if (dist < hitRadius) {
          found = planet;
        }
      });

      setHoveredPlanet(found);
      if (canvasRef.current) {
        canvasRef.current.style.cursor = found ? "pointer" : "default";
      }
    },
    [scaleVal]
  );

  // Управление
  const togglePlay = () => setIsPlaying((p) => !p);

  const resetSimulation = () => {
    timeRef.current = 0;
    setSelectedPlanet(null);
    setHoveredPlanet(null);
    setInfoVisible(false);
    setSpeed(1);
    setIsPlaying(true);
  };

  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSpeed(parseFloat(e.target.value));
  };

  // Рисуем иконку планеты в info panel
  const renderPlanetIcon = (planet: PlanetData) => {
    const iconCanvas = document.getElementById(
      "planet-icon-canvas"
    ) as HTMLCanvasElement | null;
    if (!iconCanvas) return;
    const ctx = iconCanvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, 60, 60);
    const grad = ctx.createRadialGradient(25, 25, 0, 30, 30, 25);
    grad.addColorStop(0, planet.gradient[0]);
    grad.addColorStop(1, planet.gradient[1]);
    ctx.beginPath();
    ctx.arc(30, 30, 22, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    if (planet.hasRing) {
      ctx.beginPath();
      ctx.ellipse(30, 30, 30, 8, -0.3, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(210, 190, 140, 0.7)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  };

  useEffect(() => {
    if (selectedPlanet && infoVisible) {
      // Рисуем иконку после рендера
      requestAnimationFrame(() => renderPlanetIcon(selectedPlanet));
    }
  }, [selectedPlanet, infoVisible]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#000011]">
      <canvas
        ref={canvasRef}
        className="block"
        onClick={handleClick}
        onMouseMove={handleMouseMove}
      />

      {/* Заголовок */}
      <div className="absolute top-5 left-5 z-50">
        <h1 className="text-xl font-light tracking-widest bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent">
          СОЛНЕЧНАЯ СИСТЕМА
        </h1>
        <p className="text-xs text-blue-200/40 mt-1">
          Нажмите на планету для подробной информации
        </p>
      </div>

      {/* Панель управления */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-[#0a0f28]/85 backdrop-blur-xl px-6 py-3 rounded-full border border-blue-400/20 shadow-2xl">
        <button
          onClick={togglePlay}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border ${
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
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border bg-blue-500/10 border-blue-400/30 hover:bg-blue-500/40 hover:border-blue-400/70 text-white"
        >
          ↺ Сброс
        </button>

        <div className="flex items-center gap-2">
          <label className="text-xs text-blue-200/60 whitespace-nowrap">
            Скорость:
          </label>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={speed}
            onChange={handleSpeedChange}
            className="w-24 h-1 appearance-none bg-blue-400/30 rounded-full outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-400 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(100,150,255,0.5)]"
          />
          <span className="text-xs text-blue-400 font-bold min-w-[35px] text-center">
            {speed.toFixed(1)}x
          </span>
        </div>
      </div>

      {/* Информационная панель */}
      <div
        className={`absolute top-5 right-5 w-80 bg-[#0a0f28]/90 backdrop-blur-2xl rounded-2xl border border-blue-400/20 p-6 z-50 shadow-2xl transition-transform duration-400 ease-out ${
          infoVisible ? "translate-x-0" : "translate-x-[400px]"
        }`}
      >
        <button
          onClick={() => {
            setInfoVisible(false);
            setSelectedPlanet(null);
          }}
          className="absolute top-3 right-4 text-blue-200/50 text-xl hover:text-white transition-colors bg-transparent border-none cursor-pointer"
        >
          ✕
        </button>

        {selectedPlanet && (
          <>
            <canvas
              id="planet-icon-canvas"
              width={60}
              height={60}
              className="mx-auto block mb-4 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            />
            <h2 className="text-center text-2xl mb-5 bg-gradient-to-r from-blue-400 to-blue-200 bg-clip-text text-transparent font-semibold">
              {selectedPlanet.name}
            </h2>
            <div className="grid gap-3">
              <InfoItem label="Диаметр" value={selectedPlanet.diameter} />
              <InfoItem
                label="Расстояние от Солнца"
                value={selectedPlanet.distance}
              />
              <InfoItem label="Орбитальный период" value={selectedPlanet.period} />
              <InfoItem
                label="Температура поверхности"
                value={selectedPlanet.temp}
              />
              <InfoItem label="Количество спутников" value={selectedPlanet.moons} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center px-3.5 py-2.5 bg-blue-900/20 rounded-xl border border-blue-400/10">
      <span className="text-[11px] text-blue-200/50 uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm font-semibold text-blue-100">{value}</span>
    </div>
  );
}
