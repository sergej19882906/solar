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
  description?: string;
  mesh?: THREE.Mesh;
  orbitLine?: THREE.Line;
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
    color: "#b5b5b5",
    radius: 0.38,
    orbitRadius: 8,
    speed: 4.15,
    gradient: ["#c0c0c0", "#7a7a7a"],
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: "Венера",
    diameter: "12 104 км",
    distance: "108.2 млн км",
    period: "225 дней",
    temp: "+462 °C",
    moons: "0",
    color: "#e8c56d",
    radius: 0.95,
    orbitRadius: 12,
    speed: 1.62,
    gradient: ["#e8c56d", "#c4943a"],
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: "Земля",
    diameter: "12 756 км",
    distance: "149.6 млн км",
    period: "365.25 дней",
    temp: "от −89 до +57 °C",
    moons: "1",
    color: "#4a90d9",
    radius: 1.0,
    orbitRadius: 16,
    speed: 1.0,
    gradient: ["#4a90d9", "#2d6b3f"],
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: "Марс",
    diameter: "6 792 км",
    distance: "227.9 млн км",
    period: "687 дней",
    temp: "от −87 до −5 °C",
    moons: "2",
    color: "#d45a3a",
    radius: 0.53,
    orbitRadius: 21,
    speed: 0.53,
    gradient: ["#d45a3a", "#a03020"],
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: "Юпитер",
    diameter: "142 984 км",
    distance: "778.5 млн км",
    period: "11.86 лет",
    temp: "−108 °C",
    moons: "95",
    color: "#d4a574",
    radius: 2.8,
    orbitRadius: 30,
    speed: 0.084,
    gradient: ["#d4a574", "#c47a3a"],
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: "Сатурн",
    diameter: "120 536 км",
    distance: "1 434 млн км",
    period: "29.46 лет",
    temp: "−139 °C",
    moons: "146",
    color: "#e8d5a0",
    radius: 2.3,
    orbitRadius: 40,
    speed: 0.034,
    gradient: ["#e8d5a0", "#c4a050"],
    hasRing: true,
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: "Уран",
    diameter: "51 118 км",
    distance: "2 871 млн км",
    period: "84.01 лет",
    temp: "−197 °C",
    moons: "28",
    color: "#7ec8c8",
    radius: 1.6,
    orbitRadius: 50,
    speed: 0.012,
    gradient: ["#7ec8c8", "#4a9898"],
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: "Нептун",
    diameter: "49 528 км",
    distance: "4 495 млн км",
    period: "164.8 лет",
    temp: "−201 °C",
    moons: "16",
    color: "#4466dd",
    radius: 1.5,
    orbitRadius: 58,
    speed: 0.006,
    gradient: ["#4466dd", "#2244aa"],
    angle: Math.random() * Math.PI * 2,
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
    mouse: THREE.Vector2;
    planets: PlanetData[];
    sun: THREE.Mesh;
    sunGlow: THREE.Mesh;
    clock: THREE.Clock;
  } | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [infoVisible, setInfoVisible] = useState(false);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const isPlayingRef = useRef(true);
  const speedRef = useRef(1);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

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
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // Управление камерой
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 200;
    controls.maxPolarAngle = Math.PI * 0.85;

    // Звёздный фон
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 5000;
    const positions = new Float32Array(starsCount * 3);
    const sizes = new Float32Array(starsCount);
    for (let i = 0; i < starsCount; i++) {
      const r = 200 + Math.random() * 300;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      sizes[i] = Math.random() * 1.5 + 0.5;
    }
    starsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starsGeometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const starsMaterial = new THREE.PointsMaterial({
      color: 0xccddff,
      size: 0.5,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.8,
    });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    // Свет
    const ambientLight = new THREE.AmbientLight(0x667799, 1.2);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x8899cc, 0x222244, 0.8);
    scene.add(hemiLight);

    const sunLight = new THREE.PointLight(0xffdd88, 3, 300, 0.5);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Дополнительный направленный свет для видимости планет
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.4);
    dirLight.position.set(0, 50, 0);
    scene.add(dirLight);

    // Солнце
    const sunGeometry = new THREE.SphereGeometry(3, 64, 64);
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: 0xffdd44,
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    // Дополнительный спрайт свечения вокруг Солнца
    const spriteMaterial = new THREE.SpriteMaterial({
      color: 0xffaa33,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
    });
    const sunSprite = new THREE.Sprite(spriteMaterial);
    sunSprite.scale.set(18, 18, 1);
    scene.add(sunSprite);

    // Свечение Солнца
    const glowGeometry = new THREE.SphereGeometry(3.5, 64, 64);
    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        viewVector: { value: camera.position },
      },
      vertexShader: `
        uniform vec3 viewVector;
        varying float intensity;
        void main() {
          vec3 vNormal = normalize(normalMatrix * normal);
          vec3 vNormel = normalize(normalMatrix * viewVector);
          intensity = pow(0.7 - dot(vNormal, vNormel), 2.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying float intensity;
        void main() {
          vec3 glow = vec3(1.0, 0.7, 0.2) * intensity;
          gl_FragColor = vec4(glow, intensity * 0.6);
        }
      `,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
    });
    const sunGlow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(sunGlow);

    // Корона Солнца (внешнее свечение)
    const coronaGeometry = new THREE.SphereGeometry(5, 32, 32);
    const coronaMaterial = new THREE.ShaderMaterial({
      uniforms: {
        viewVector: { value: camera.position },
      },
      vertexShader: `
        uniform vec3 viewVector;
        varying float intensity;
        void main() {
          vec3 vNormal = normalize(normalMatrix * normal);
          vec3 vNormel = normalize(normalMatrix * viewVector);
          intensity = pow(0.5 - dot(vNormal, vNormel), 3.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying float intensity;
        void main() {
          vec3 glow = vec3(1.0, 0.5, 0.1) * intensity;
          gl_FragColor = vec4(glow, intensity * 0.3);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
    });
    const corona = new THREE.Mesh(coronaGeometry, coronaMaterial);
    scene.add(corona);

    // Планеты
    const planets: PlanetData[] = planetsData.map((data) => ({ ...data }));

    planets.forEach((planet) => {
      // Планета
      const geometry = new THREE.SphereGeometry(planet.radius, 32, 32);
      const baseColor = new THREE.Color(planet.color);
      const material = new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: baseColor.clone().multiplyScalar(0.35),
        emissiveIntensity: 1.0,
        roughness: 0.7,
        metalness: 0.1,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { planetName: planet.name };

      // Начальная позиция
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
        orbitPoints.push(
          Math.cos(a) * planet.orbitRadius,
          0,
          Math.sin(a) * planet.orbitRadius
        );
      }
      orbitGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(orbitPoints, 3)
      );
      const orbitMaterial = new THREE.LineBasicMaterial({
        color: 0x5577cc,
        transparent: true,
        opacity: 0.25,
      });
      const orbitLine = new THREE.Line(orbitGeometry, orbitMaterial);
      scene.add(orbitLine);
      planet.orbitLine = orbitLine;

      // Кольцо Сатурна
      if (planet.hasRing) {
        const ringGeometry = new THREE.RingGeometry(
          planet.radius * 1.4,
          planet.radius * 2.2,
          64
        );
        const ringMaterial = new THREE.MeshBasicMaterial({
          color: 0xc8b878,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.6,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI * 0.45;
        mesh.add(ring);

        // Второе кольцо
        const ring2Geometry = new THREE.RingGeometry(
          planet.radius * 1.2,
          planet.radius * 1.38,
          64
        );
        const ring2Material = new THREE.MeshBasicMaterial({
          color: 0xa89858,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.4,
        });
        const ring2 = new THREE.Mesh(ring2Geometry, ring2Material);
        ring2.rotation.x = Math.PI * 0.45;
        mesh.add(ring2);
      }
    });

    // Raycaster
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const clock = new THREE.Clock();

    sceneRef.current = {
      scene,
      camera,
      renderer,
      controls,
      raycaster,
      mouse,
      planets,
      sun,
      sunGlow,
      clock,
    };

    // Анимация
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (isPlayingRef.current) {
        planets.forEach((planet) => {
          if (!planet.mesh) return;
          const currentAngle = (planet.angle || 0) + delta * planet.speed * speedRef.current * 0.3;
          planet.angle = currentAngle;
          planet.mesh.position.x = Math.cos(currentAngle) * planet.orbitRadius;
          planet.mesh.position.z = Math.sin(currentAngle) * planet.orbitRadius;
          // Вращение планеты вокруг оси
          planet.mesh.rotation.y += delta * 0.5;
        });
      }

      // Обновление свечения Солнца
      (sunGlow.material as THREE.ShaderMaterial).uniforms.viewVector.value = camera.position;
      (corona.material as THREE.ShaderMaterial).uniforms.viewVector.value = camera.position;

      // Пульсация Солнца
      const pulse = 1 + Math.sin(Date.now() * 0.002) * 0.02;
      sun.scale.set(pulse, pulse, pulse);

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
      container.removeChild(renderer.domElement);
    };
  }, []);

  // Обработка клика
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (!sceneRef.current) return;
      const { camera, raycaster, planets, renderer } = sceneRef.current;

      const rect = renderer.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      raycaster.setFromCamera(mouse, camera);

      const meshes = planets
        .map((p) => p.mesh)
        .filter((m): m is THREE.Mesh => m !== undefined);
      const intersects = raycaster.intersectObjects(meshes);

      if (intersects.length > 0) {
        const hitMesh = intersects[0].object;
        const planet = planets.find((p) => p.mesh === hitMesh);
        if (planet) {
          setSelectedPlanet(planet);
          setInfoVisible(true);

          // Подсветка орбиты
          planets.forEach((p) => {
            if (p.orbitLine) {
              (p.orbitLine.material as THREE.LineBasicMaterial).opacity =
                p === planet ? 0.5 : 0.15;
              (p.orbitLine.material as THREE.LineBasicMaterial).color.set(
                p === planet ? 0x6699ff : 0x4466aa
              );
            }
          });
        }
      } else {
        setSelectedPlanet(null);
        setInfoVisible(false);
        // Сброс подсветки
        sceneRef.current.planets.forEach((p) => {
          if (p.orbitLine) {
            (p.orbitLine.material as THREE.LineBasicMaterial).opacity = 0.15;
            (p.orbitLine.material as THREE.LineBasicMaterial).color.set(0x4466aa);
          }
        });
      }
    },
    []
  );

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

    const meshes = planets
      .map((p) => p.mesh)
      .filter((m): m is THREE.Mesh => m !== undefined);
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

  // Управление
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
      {/* 3D Canvas контейнер */}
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
          3D интерактивная модель • Вращайте камеру мышью • Нажмите на планету
        </p>
      </div>

      {/* Тултип */}
      {hoveredName && (
        <div
          className="fixed z-[200] pointer-events-none bg-[#0a0f28]/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-blue-400/30 text-xs text-blue-100 whitespace-nowrap"
          style={{
            left: tooltipPos.x + 15,
            top: tooltipPos.y - 10,
          }}
        >
          {hoveredName}
        </div>
      )}

      {/* Панель управления */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-[#0a0f28]/85 backdrop-blur-xl px-6 py-3 rounded-full border border-blue-400/20 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <button
          onClick={togglePlay}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border ${
            isPlaying
              ? "bg-blue-500/20 border-blue-400/40 shadow-[0_0_15px_rgba(60,100,255,0.3)]"
              : "bg-blue-500/10 border-blue-400/30"
          } hover:bg-blue-500/40 hover:border-blue-400/70 text-white cursor-pointer`}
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
                  (p.orbitLine.material as THREE.LineBasicMaterial).opacity = 0.15;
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

      {/* Подсказка управления камерой */}
      <div className="absolute bottom-20 left-5 z-50 pointer-events-none">
        <div className="text-[10px] text-blue-200/30 space-y-0.5">
          <p>🖱 ЛКМ + перетаскивание — вращение</p>
          <p>🖱 Колёсико — масштаб</p>
          <p>🖱 ПКМ + перетаскивание — перемещение</p>
        </div>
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
