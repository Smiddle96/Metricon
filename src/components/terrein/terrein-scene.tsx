"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Line, OrbitControls, OrthographicCamera, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { meters, type MeterId, type MeterInfo } from "./meters";

const KLEUR = {
  plaat: "#dde2eb",
  plaatRand: "#1a2336",
  pad: "#c3cad7",
  gebouw: "#f4f6fa",
  gebouwDak: "#1a2336",
  raam: "#5fb4cf",
  hal: "#eef1f6",
  band: "#8e9ab0",
  machine: "#34435f",
  product: "#e9b65b",
  paneel: "#24518a",
  paneelRand: "#9aa9bf",
  turbine: "#ffffff",
  boom: "#4f9474",
  kabel: "#7b879c",
  data: "#0f8fb8",
  meter: "#eda92f",
  kast: "#1a2336",
};

type SceneProps = {
  geselecteerd: MeterId | null;
  kies: (id: MeterId | null) => void;
  beweging: boolean;
  draaien: boolean;
  /** Uitleg in de scène tonen (op smalle schermen staat die eronder) */
  wolkjes: boolean;
};

/* ---------- camera: past de zoom aan de breedte aan ---------- */
function Camera() {
  const { size } = useThree();
  const zoom = Math.min(size.width / 27, size.height / 20.5);
  return <OrthographicCamera makeDefault position={[13, 12, 15]} zoom={zoom} near={-50} far={200} />;
}

/* ---------- ondergrond ---------- */
function Plaat() {
  return (
    <group>
      <RoundedBox args={[21, 0.5, 14]} radius={0.25} position={[0, -0.25, 0.5]} receiveShadow>
        <meshStandardMaterial color={KLEUR.plaat} roughness={0.95} />
      </RoundedBox>
      <mesh position={[0, -0.62, 0.5]}>
        <boxGeometry args={[20.6, 0.3, 13.6]} />
        <meshStandardMaterial color={KLEUR.plaatRand} />
      </mesh>
      {/* weg */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, -1.9]} receiveShadow>
        <planeGeometry args={[20, 0.9]} />
        <meshStandardMaterial color={KLEUR.pad} />
      </mesh>
    </group>
  );
}

/* ---------- gebouw met ramen ---------- */
function Gebouw({ pos, maat }: { pos: [number, number]; maat: [number, number, number] }) {
  const [b, h, d] = maat;
  const rijen = Math.max(1, Math.floor((h - 0.4) / 0.55));
  const kolommen = Math.max(1, Math.floor((b - 0.3) / 0.45));
  const ramen = useMemo(() => {
    const r: { x: number; y: number; aan: boolean }[] = [];
    for (let i = 0; i < rijen; i++)
      for (let j = 0; j < kolommen; j++)
        r.push({
          x: -b / 2 + 0.3 + j * ((b - 0.6) / Math.max(1, kolommen - 1)),
          y: 0.45 + i * 0.55,
          aan: (i * 7 + j * 3) % 5 !== 0,
        });
    return r;
  }, [b, rijen, kolommen]);
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[b, h, d]} />
        <meshStandardMaterial color={KLEUR.gebouw} roughness={0.8} />
      </mesh>
      <mesh position={[0, h + 0.04, 0]}>
        <boxGeometry args={[b + 0.06, 0.08, d + 0.06]} />
        <meshStandardMaterial color={KLEUR.gebouwDak} />
      </mesh>
      {ramen.map((r, i) => (
        <group key={i}>
          <mesh position={[r.x, r.y, d / 2 + 0.005]}>
            <planeGeometry args={[0.26, 0.3]} />
            <meshStandardMaterial
              color={r.aan ? KLEUR.raam : "#aab5c7"}
              emissive={r.aan ? KLEUR.raam : "#000"}
              emissiveIntensity={r.aan ? 0.15 : 0}
            />
          </mesh>
          <mesh position={[b / 2 + 0.005, r.y, r.x * (d / b)]} rotation-y={Math.PI / 2}>
            <planeGeometry args={[0.26, 0.3]} />
            <meshStandardMaterial
              color={r.aan ? KLEUR.raam : "#aab5c7"}
              emissive={r.aan ? KLEUR.raam : "#000"}
              emissiveIntensity={r.aan ? 0.1 : 0}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------- netstation ---------- */
function Netstation({ beweging }: { beweging: boolean }) {
  const straal = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!straal.current || !beweging) return;
    const m = straal.current.material as THREE.MeshBasicMaterial;
    m.opacity = 0.12 + 0.1 * Math.sin(clock.elapsedTime * 2);
  });
  return (
    <group position={[0, 0, -3.5]}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[1.6, 1.2, 1.2]} />
        <meshStandardMaterial color="#34435f" />
      </mesh>
      {[-0.45, 0, 0.45].map((x) => (
        <mesh key={x} position={[x, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.5, 10]} />
          <meshStandardMaterial color="#7d8ca5" />
        </mesh>
      ))}
      {/* datastraal naar het portal */}
      <mesh ref={straal} position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 1.6, 24, 1, true]} />
        <meshBasicMaterial color={KLEUR.data} transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ---------- fabriekshal met productielijnen ---------- */
function Productielijn({ z, beweging, fase }: { z: number; beweging: boolean; fase: number }) {
  const producten = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!producten.current || !beweging) return;
    producten.current.children.forEach((p) => {
      p.position.x += dt * 0.6;
      if (p.position.x > 2.5) p.position.x = -2.1;
    });
  });
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0.2, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.2, 0.5]} />
        <meshStandardMaterial color={KLEUR.band} />
      </mesh>
      {[-1.6, 2.0].map((x) => (
        <mesh key={x} position={[x, 0.11, 0]}>
          <boxGeometry args={[0.1, 0.22, 0.45]} />
          <meshStandardMaterial color="#55607a" />
        </mesh>
      ))}
      {[-0.5, 1.5].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[0.8, 0.9, 0.75]} />
            <meshStandardMaterial color={KLEUR.machine} />
          </mesh>
          <mesh position={[0, 0.85, 0.38]}>
            <planeGeometry args={[0.3, 0.16]} />
            <meshStandardMaterial color={KLEUR.data} emissive={KLEUR.data} emissiveIntensity={0.5 + i * 0.2} />
          </mesh>
        </group>
      ))}
      <group ref={producten}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-2.1 + ((i * 1.15 + fase) % 4.6), 0.5, 0]} castShadow>
            <boxGeometry args={[0.22, 0.16, 0.22]} />
            <meshStandardMaterial color={KLEUR.product} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Fabriek({ beweging }: { beweging: boolean }) {
  const cx = -0.25;
  return (
    <group>
      {/* vloer */}
      <mesh position={[cx, 0.03, 3.9]} receiveShadow>
        <boxGeometry args={[6.6, 0.06, 4.1]} />
        <meshStandardMaterial color="#c9d0dc" />
      </mesh>
      {/* achterwand en rechterwand */}
      <mesh position={[cx, 1.2, 1.85]} castShadow receiveShadow>
        <boxGeometry args={[6.6, 2.4, 0.12]} />
        <meshStandardMaterial color={KLEUR.hal} />
      </mesh>
      <mesh position={[3.05, 1.2, 3.9]} castShadow receiveShadow>
        <boxGeometry args={[0.12, 2.4, 4.1]} />
        <meshStandardMaterial color={KLEUR.hal} />
      </mesh>
      {/* kolommen en dakspanten (open dak, zodat je naar binnen kijkt) */}
      {[-3.55, 3.05].flatMap((x) =>
        [1.85, 5.95].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 1.2, z]} castShadow>
            <boxGeometry args={[0.14, 2.4, 0.14]} />
            <meshStandardMaterial color="#55607a" />
          </mesh>
        )),
      )}
      {[1.85, 3.2, 4.6, 5.95].map((z) => (
        <mesh key={z} position={[cx, 2.42, z]}>
          <boxGeometry args={[6.75, 0.1, 0.1]} />
          <meshStandardMaterial color="#55607a" />
        </mesh>
      ))}
      <mesh position={[-3.55, 2.42, 3.9]}>
        <boxGeometry args={[0.1, 0.1, 4.2]} />
        <meshStandardMaterial color="#55607a" />
      </mesh>
      <Productielijn z={2.6} beweging={beweging} fase={0} />
      <Productielijn z={3.8} beweging={beweging} fase={0.6} />
      <Productielijn z={5.0} beweging={beweging} fase={1.3} />
    </group>
  );
}

/* ---------- zon- en windpark ---------- */
function Zonnepark() {
  const rijen = [1.5, 2.5, 3.5, 4.5, 5.5];
  return (
    <group position={[7.3, 0, 0]}>
      {rijen.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 0.42, 0]} rotation-x={-0.55} castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.05, 0.75]} />
            <meshStandardMaterial color={KLEUR.paneel} metalness={0.3} roughness={0.3} emissive="#123a5c" emissiveIntensity={0.6} />
          </mesh>
          {[-1.8, 0, 1.8].map((x) => (
            <mesh key={x} position={[x, 0.2, 0.1]}>
              <boxGeometry args={[0.06, 0.4, 0.06]} />
              <meshStandardMaterial color="#5d6c86" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Windturbine({ pos, beweging, start }: { pos: [number, number]; beweging: boolean; start: number }) {
  const rotor = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (rotor.current && beweging) rotor.current.rotation.z -= dt * 1.1;
  });
  return (
    <group position={[pos[0], 0, pos[1]]} rotation-y={0.5}>
      <mesh position={[0, 2.6, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.15, 5.2, 12]} />
        <meshStandardMaterial color={KLEUR.turbine} />
      </mesh>
      <mesh position={[0, 5.25, -0.1]} castShadow>
        <boxGeometry args={[0.28, 0.28, 0.65]} />
        <meshStandardMaterial color={KLEUR.turbine} />
      </mesh>
      <group ref={rotor} position={[0, 5.25, 0.27]} rotation-z={start}>
        <mesh>
          <sphereGeometry args={[0.13, 12, 12]} />
          <meshStandardMaterial color={KLEUR.turbine} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-z={(i * Math.PI * 2) / 3}>
            <mesh position={[0, 1.0, 0]} castShadow>
              <boxGeometry args={[0.13, 2.0, 0.04]} />
              <meshStandardMaterial color={KLEUR.turbine} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Boom({ pos, s = 1 }: { pos: [number, number]; s?: number }) {
  return (
    <group position={[pos[0], 0, pos[1]]} scale={s}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 0.3, 6]} />
        <meshStandardMaterial color="#3b3a33" />
      </mesh>
      <mesh position={[0, 0.6, 0]} castShadow>
        <coneGeometry args={[0.32, 0.8, 7]} />
        <meshStandardMaterial color={KLEUR.boom} roughness={1} />
      </mesh>
    </group>
  );
}

/* ---------- kabels met datapulsen ---------- */
function Kabel({ punten, beweging, snelheid = 0.25, verschuiving = 0 }: {
  punten: [number, number][];
  beweging: boolean;
  snelheid?: number;
  verschuiving?: number;
}) {
  const p3 = useMemo(() => punten.map(([x, z]) => new THREE.Vector3(x, 0.04, z)), [punten]);
  const lengtes = useMemo(() => {
    const l = [0];
    for (let i = 1; i < p3.length; i++) l.push(l[i - 1] + p3[i].distanceTo(p3[i - 1]));
    return l;
  }, [p3]);
  const totaal = lengtes[lengtes.length - 1];
  const pulsen = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!pulsen.current) return;
    pulsen.current.visible = beweging;
    if (!beweging) return;
    pulsen.current.children.forEach((c, i) => {
      const t = ((clock.elapsedTime * snelheid + verschuiving + i / 3) % 1) * totaal;
      let k = 1;
      while (k < lengtes.length - 1 && lengtes[k] < t) k++;
      const a = p3[k - 1];
      const b = p3[k];
      const f = (t - lengtes[k - 1]) / (lengtes[k] - lengtes[k - 1] || 1);
      c.position.lerpVectors(a, b, f);
      c.position.y = 0.09;
    });
  });

  return (
    <group>
      <Line points={p3} color={KLEUR.kabel} lineWidth={2.2} />
      <group ref={pulsen}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshBasicMaterial color={KLEUR.data} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------- meter met aanklikbare markering ---------- */
function Meter({ info, actief, kies, beweging, wolkje }: {
  info: MeterInfo;
  actief: boolean;
  kies: (id: MeterId | null) => void;
  beweging: boolean;
  wolkje: boolean;
}) {
  const ring = useRef<THREE.Mesh>(null);
  const pin = useRef<THREE.Group>(null);
  const [x, , z] = info.positie;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ring.current) {
      const s = beweging ? 1 + ((t * 0.8 + x) % 1) * 1.4 : 1.6;
      ring.current.scale.setScalar(actief ? 1.8 : s);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = actief ? 0.9 : beweging ? 1 - ((t * 0.8 + x) % 1) : 0.6;
    }
    if (pin.current) pin.current.position.y = 1.15 + (beweging ? Math.sin(t * 2 + x) * 0.06 : 0);
  });

  const klik = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    kies(actief ? null : info.id);
  };

  return (
    <group position={[x, 0, z]}>
      {/* meterkast */}
      <mesh
        position={[0, 0.32, 0]}
        castShadow
        onClick={klik}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <boxGeometry args={[0.36, 0.64, 0.26]} />
        <meshStandardMaterial color={KLEUR.kast} />
      </mesh>
      <mesh position={[0, 0.42, 0.135]}>
        <planeGeometry args={[0.22, 0.14]} />
        <meshStandardMaterial color={KLEUR.meter} emissive={KLEUR.meter} emissiveIntensity={actief ? 1.4 : 0.8} />
      </mesh>
      {/* ring op de grond */}
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.32, 0.38, 40]} />
        <meshBasicMaterial color={KLEUR.meter} transparent opacity={0.8} depthWrite={false} />
      </mesh>
      {/* zwevende pin */}
      <group ref={pin} position={[0, 1.15, 0]}>
        <mesh
          onClick={klik}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "")}
        >
          <sphereGeometry args={[actief ? 0.19 : 0.15, 20, 20]} />
          <meshStandardMaterial color={KLEUR.meter} emissive={KLEUR.meter} emissiveIntensity={actief ? 1.2 : 0.7} />
        </mesh>
        <mesh position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.55, 6]} />
          <meshBasicMaterial color={KLEUR.meter} transparent opacity={0.6} />
        </mesh>
      </group>

      {actief && wolkje && (
        <Html position={[0, 1.55, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className="pointer-events-auto relative w-64 -translate-x-1/2 -translate-y-full rounded-xl border border-accent/40 bg-vlak/95 p-4 text-left shadow-[0_18px_40px_-12px_rgba(26,35,54,0.35)] backdrop-blur">
            <p className="text-xs text-accent-tekst">{info.plek}</p>
            <p className="mt-0.5 text-base font-semibold text-tekst">{info.soort}</p>
            <p className="mt-2 text-sm leading-relaxed text-zacht">{info.tekst}</p>
            <button
              type="button"
              onClick={() => kies(null)}
              className="absolute right-2 top-2 rounded px-1.5 text-lg leading-none text-zacht hover:text-tekst"
              aria-label="Uitleg sluiten"
            >
              ×
            </button>
            <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-accent/40 bg-vlak" />
          </div>
        </Html>
      )}
    </group>
  );
}

/* ---------- scène ---------- */
export default function TerreinScene({ geselecteerd, kies, beweging, draaien, wolkjes }: SceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      frameloop={beweging ? "always" : "demand"}
      onPointerMissed={() => kies(null)}
      gl={{ antialias: true }}
      style={{ touchAction: draaien ? "none" : "pan-y" }}
    >
      <Camera />
      <color attach="background" args={["#eceff4"]} />
      <hemisphereLight args={["#ffffff", "#d5dbe6", 2.3]} />
      <directionalLight
        position={[8, 14, 6]}
        intensity={2.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight position={[-10, 6, -8]} intensity={0.35} color="#dfeaff" />

      <group position={[0, 0, -0.6]}>
        <Plaat />
        <Gebouw pos={[-8, -3.2]} maat={[1.9, 4.4, 1.8]} />
        <Gebouw pos={[-5.9, -3.6]} maat={[1.6, 2.9, 1.5]} />
        <Gebouw pos={[-7.3, -0.6]} maat={[2.4, 1.9, 1.6]} />
        <Netstation beweging={beweging} />
        <Fabriek beweging={beweging} />
        <Zonnepark />
        <Windturbine pos={[6.2, -3.6]} beweging={beweging} start={0.3} />
        <Windturbine pos={[8.9, -2.4]} beweging={beweging} start={1.4} />
        <Boom pos={[-9.2, 1.4]} />
        <Boom pos={[-8.4, 2.4]} s={0.8} />
        <Boom pos={[-9.3, 4.6]} s={1.1} />
        <Boom pos={[3.9, -4.6]} s={0.9} />
        <Boom pos={[-3.2, -5.0]} />
        <Boom pos={[9.6, 6.2]} s={0.8} />

        {/* kabels: meters → netstation */}
        <Kabel punten={[[-4.1, -0.6], [-4.1, -2.7], [-0.8, -2.7], [-0.8, -3.0]]} beweging={beweging} />
        <Kabel punten={[[4.4, 0.9], [4.4, -2.7], [0.8, -2.7], [0.8, -3.0]]} beweging={beweging} verschuiving={0.4} />
        {[2.6, 3.8, 5.0].map((z, i) => (
          <Kabel
            key={z}
            punten={[[-2.6, z], [-3.9, z], [-3.9, -0.6], [-4.1, -0.6]]}
            beweging={beweging}
            snelheid={0.3}
            verschuiving={i * 0.21}
          />
        ))}

        {meters.map((m) => (
          <Meter key={m.id} info={m} actief={geselecteerd === m.id} kies={kies} beweging={beweging} wolkje={wolkjes} />
        ))}
      </group>

      <OrbitControls
        enabled={draaien}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={0.75}
        maxPolarAngle={1.15}
        minAzimuthAngle={0.25}
        maxAzimuthAngle={1.2}
        rotateSpeed={0.5}
        enableDamping
        target={[0, 1.4, 0]}
      />
    </Canvas>
  );
}
