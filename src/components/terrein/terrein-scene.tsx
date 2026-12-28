"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, Html, Line, OrbitControls, OrthographicCamera, RoundedBox } from "@react-three/drei";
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
  turbine: "#9fadc4",
  boom: "#4f9474",
  kabel: "#7b879c",
  data: "#0f8fb8",
  meter: "#eda92f",
  kast: "#1a2336",
};

/* ---------- bliksemschicht (datapulsen en markering boven de meters) ---------- */
const BLIKSEM = (() => {
  const v = new THREE.Shape(
    [[0.12, 1], [-0.52, -0.12], [-0.08, -0.12], [-0.2, -1], [0.52, 0.2], [0.06, 0.2], [0.42, 1]].map(([x, y]) => new THREE.Vector2(x, y)),
  );
  return new THREE.ExtrudeGeometry(v, { depth: 0.18, bevelEnabled: false });
})();

/* Beeldmerk uit src/components/logo.tsx (amber variant) als textuur */
function maakBeeldmerk() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const s = 512 / 138;
  g.setTransform(s, 0, 0, s, 9 * s, 0);
  g.lineJoin = "round";
  g.fillStyle = g.strokeStyle = "#e9b65b";
  g.lineWidth = 6;
  const vlak = new Path2D("M60 3 L117 36 L117 102 L60 135 L3 102 L3 36 Z");
  g.fill(vlak);
  g.stroke(vlak);
  g.fillStyle = "#ffffff";
  g.fillRect(22.4, 37, 75.2, 7.8);
  g.lineJoin = "miter";
  g.strokeStyle = "#1a2336";
  g.lineWidth = 11.2;
  g.stroke(new Path2D("M28 103 V56.4 H46.8 V79.6 H73.2 V56.4 H92 V103"));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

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
  const zoom = Math.min(size.width / 32, size.height / 22.5);
  return <OrthographicCamera makeDefault position={[13, 12, 15]} zoom={zoom} near={-50} far={200} />;
}

/* ---------- ondergrond: loopt van x = -10,5 tot 17,6 ---------- */
const BREEDTE = 28.1;
const MIDDEN = 3.55;

function Plaat() {
  return (
    <group>
      <RoundedBox args={[BREEDTE, 0.5, 14]} radius={0.25} position={[MIDDEN, -0.25, 0.5]} receiveShadow>
        <meshStandardMaterial color={KLEUR.plaat} roughness={0.95} />
      </RoundedBox>
      <mesh position={[MIDDEN, -0.62, 0.5]}>
        <boxGeometry args={[BREEDTE - 0.4, 0.3, 13.6]} />
        <meshStandardMaterial color={KLEUR.plaatRand} />
      </mesh>
      {/* weg */}
      <mesh rotation-x={-Math.PI / 2} position={[MIDDEN, 0.005, -1.9]} receiveShadow>
        <planeGeometry args={[BREEDTE - 1, 0.9]} />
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
  const beeldmerk = useMemo(() => maakBeeldmerk(), []);
  useFrame(({ clock }) => {
    if (!straal.current || !beweging) return;
    const m = straal.current.material as THREE.MeshBasicMaterial;
    m.opacity = 0.12 + 0.1 * Math.sin(clock.elapsedTime * 2);
  });
  return (
    <group position={[0, 0, -3.5]}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[2, 1.7, 1.7]} />
        <meshStandardMaterial color="#1a2336" />
      </mesh>
      {/* logo op de twee zijden die je ziet */}
      <mesh position={[0, 0.85, 0.856]}>
        <planeGeometry args={[1.35, 1.35]} />
        <meshBasicMaterial map={beeldmerk} transparent toneMapped={false} />
      </mesh>
      <mesh position={[1.006, 0.85, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[1.35, 1.35]} />
        <meshBasicMaterial map={beeldmerk} transparent toneMapped={false} />
      </mesh>
      {[-0.45, 0, 0.45].map((x) => (
        <mesh key={x} position={[x, 1.92, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.5, 10]} />
          <meshStandardMaterial color="#7d8ca5" />
        </mesh>
      ))}
      {/* datastraal naar het portal */}
      <mesh ref={straal} position={[0, 2.95, 0]}>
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
          <mesh position={[0, 0.42, 0]} rotation-x={0.55} castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.05, 0.75]} />
            <meshStandardMaterial color={KLEUR.paneel} metalness={0.3} roughness={0.3} emissive="#123a5c" emissiveIntensity={0.6} />
          </mesh>
          {/* celverdeling */}
          <group position={[0, 0.42, 0]} rotation-x={0.55}>
            {[-1.4, -0.7, 0, 0.7, 1.4].map((x) => (
              <mesh key={x} position={[x, 0.028, 0]}>
                <boxGeometry args={[0.03, 0.01, 0.75]} />
                <meshStandardMaterial color="#c9d6e8" />
              </mesh>
            ))}
            <mesh position={[0, 0.028, 0]}>
              <boxGeometry args={[4.2, 0.01, 0.02]} />
              <meshStandardMaterial color="#c9d6e8" />
            </mesh>
          </group>
          {[-1.8, 0, 1.8].map((x) => (
            <mesh key={x} position={[x, 0.2, -0.1]}>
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

/* ---------- batterij: twee containers met een laadstand die op- en afloopt ---------- */
function Batterij({ beweging }: { beweging: boolean }) {
  const stand = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!stand.current) return;
    // 0..1..0: laden en ontladen
    const vol = beweging ? 0.55 - 0.5 * Math.cos(clock.elapsedTime * 0.5) : 0.7;
    stand.current.children.forEach((blok, i) => {
      const deel = (i % 5) / 5;
      ((blok as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(vol > deel ? "#23a06b" : "#c3cad7");
    });
  });
  const xs = [6.9, 9.1];
  return (
    <group position={[0, 0, -0.35]}>
      <mesh position={[8, 0.03, 0]} receiveShadow>
        <boxGeometry args={[4.5, 0.06, 1.5]} />
        <meshStandardMaterial color="#c9d0dc" />
      </mesh>
      {xs.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[1.9, 0.16, 0.95]} />
            <meshStandardMaterial color={KLEUR.kast} />
          </mesh>
          <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
            <boxGeometry args={[2, 1.1, 1]} />
            <meshStandardMaterial color={KLEUR.gebouw} roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.33, 0]}>
            <boxGeometry args={[2.04, 0.06, 1.04]} />
            <meshStandardMaterial color={KLEUR.product} />
          </mesh>
          {/* ventilatie op het dak */}
          {[-0.55, 0.55].map((v) => (
            <mesh key={v} position={[v, 1.42, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.24, 0.12, 20]} />
              <meshStandardMaterial color={KLEUR.machine} />
            </mesh>
          ))}
          {/* bliksemschicht op de kopse kant */}
          <mesh geometry={BLIKSEM} position={[1.002, 0.78, 0]} rotation-y={Math.PI / 2} scale={[0.36, 0.36, 0.05]}>
            <meshBasicMaterial color={KLEUR.meter} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group ref={stand}>
        {xs.flatMap((x) =>
          [0, 1, 2, 3, 4].map((i) => (
            <mesh key={`${x}${i}`} position={[x - 0.66 + i * 0.33, 0.78, 0.506]}>
              <planeGeometry args={[0.25, 0.62]} />
              <meshBasicMaterial color="#23a06b" toneMapped={false} />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
}

/* ---------- laadplein ---------- */
function Auto({ pos, kleur, omgekeerd = false }: { pos: [number, number]; kleur: string; omgekeerd?: boolean }) {
  return (
    <group position={[pos[0], 0.05, pos[1]]} rotation-y={omgekeerd ? Math.PI : 0}>
      <RoundedBox args={[0.82, 0.32, 1.8]} radius={0.12} position={[0, 0.32, 0]} castShadow>
        <meshStandardMaterial color={kleur} roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[0.68, 0.3, 0.95]} radius={0.1} position={[0, 0.58, 0.1]} castShadow>
        <meshStandardMaterial color="#2b3a55" roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0.735, 0.1]}>
        <boxGeometry args={[0.52, 0.02, 0.62]} />
        <meshStandardMaterial color={kleur} roughness={0.45} />
      </mesh>
      {[-0.39, 0.39].flatMap((x) =>
        [-0.55, 0.55].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.17, z]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.17, 0.17, 0.12, 16]} />
            <meshStandardMaterial color="#1a2336" />
          </mesh>
        )),
      )}
    </group>
  );
}

const VAKKEN = [12.3, 13.5, 14.7, 15.9];
const PAALRIJ = 2.7; // laadpalen in het midden, auto's aan beide kanten
const AUTOS: { vak: number; kant: 1 | -1; kleur: string }[] = [
  { vak: 0, kant: -1, kleur: "#f4f6fa" },
  { vak: 2, kant: -1, kleur: "#e9b65b" },
  { vak: 3, kant: -1, kleur: "#4f8fb0" },
  { vak: 0, kant: 1, kleur: "#e9b65b" },
  { vak: 1, kant: 1, kleur: "#f4f6fa" },
  { vak: 3, kant: 1, kleur: "#34507d" },
];

function Laadplein() {
  return (
    <group>
      <mesh position={[14.1, 0.025, PAALRIJ]} receiveShadow>
        <boxGeometry args={[5.3, 0.05, 6]} />
        <meshStandardMaterial color="#aeb8c9" roughness={0.95} />
      </mesh>
      {/* inrit vanaf de weg */}
      <mesh position={[14.1, 0.012, -0.9]} receiveShadow>
        <boxGeometry args={[1.7, 0.024, 1.3]} />
        <meshStandardMaterial color={KLEUR.pad} />
      </mesh>
      {/* belijning */}
      {[11.7, 12.9, 14.1, 15.3, 16.5].flatMap((x) =>
        [-1, 1].map((k) => (
          <mesh key={`${x}${k}`} rotation-x={-Math.PI / 2} position={[x, 0.056, PAALRIJ + k * 1.6]}>
            <planeGeometry args={[0.05, 2]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        )),
      )}
      {VAKKEN.map((x) => (
        <group key={x} position={[x, 0.05, PAALRIJ]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.3, 1.1, 0.24]} />
            <meshStandardMaterial color={KLEUR.kast} />
          </mesh>
          <mesh position={[0, 0.82, 0.125]}>
            <planeGeometry args={[0.2, 0.26]} />
            <meshBasicMaterial color={KLEUR.raam} toneMapped={false} />
          </mesh>
          <mesh position={[0, 1.13, 0]}>
            <boxGeometry args={[0.34, 0.07, 0.28]} />
            <meshStandardMaterial color={KLEUR.product} />
          </mesh>
        </group>
      ))}
      {AUTOS.map((a) => {
        const x = VAKKEN[a.vak];
        const k = a.kant;
        return (
          <group key={`${a.vak}${k}`}>
            <Auto pos={[x, PAALRIJ + k * 1.65]} kleur={a.kleur} omgekeerd={k === -1} />
            {/* laadkabel */}
            <Line
              points={[
                [x + 0.15, 0.75, PAALRIJ + k * 0.1],
                [x + 0.27, 0.42, PAALRIJ + k * 0.35],
                [x + 0.27, 0.3, PAALRIJ + k * 0.6],
                [x + 0.2, 0.42, PAALRIJ + k * 0.82],
              ]}
              color={KLEUR.data}
              lineWidth={2.4}
            />
          </group>
        );
      })}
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
      c.position.y = 0.32;
    });
  });

  return (
    <group>
      <Line points={p3} color={KLEUR.kabel} lineWidth={2.2} />
      <group ref={pulsen}>
        {[0, 1, 2].map((i) => (
          <Billboard key={i}>
            <mesh geometry={BLIKSEM} scale={0.24}>
              <meshBasicMaterial color={KLEUR.data} toneMapped={false} />
            </mesh>
          </Billboard>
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
    <group position={[x, 0, z]} scale={info.id === "hoofdmeter" ? 1.45 : 1}>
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
        <Billboard>
          <mesh geometry={BLIKSEM} scale={actief ? 0.38 : 0.31}>
            <meshBasicMaterial color={KLEUR.meter} toneMapped={false} />
          </mesh>
          {/* ruimer, onzichtbaar klikvlak */}
          <mesh
            onClick={klik}
            onPointerOver={() => (document.body.style.cursor = "pointer")}
            onPointerOut={() => (document.body.style.cursor = "")}
          >
            <planeGeometry args={[0.7, 0.9]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </Billboard>
        <mesh position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.55, 6]} />
          <meshBasicMaterial color={KLEUR.meter} transparent opacity={0.6} />
        </mesh>
      </group>

      {actief && wolkje && (
        <Html position={[0, 1.65, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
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

/* Vaste kabelroutes: kantoren en tussenmeters → hoofdmeter → netstation, en BPM's → netstation */
const HOOFDKABEL: [number, number][] = [[-2.9, -3.0], [-1.0, -3.0]];
const KANTOORKABEL: [number, number][] = [[-5.05, -3.0], [-2.9, -3.0]];
const PRODUCTIEKABEL: [number, number][] = [[4.4, 0.9], [4.4, -3.0], [1.0, -3.0]];
const WINDKABEL: [number, number][] = [[5.2, -3.0], [1.0, -3.0]];
const TURBINEKABELS: [number, number][][] = [
  [[6.9, -4.3], [6.9, -3.0], [5.2, -3.0]],
  [[10.6, -3.8], [10.6, -3.0], [5.2, -3.0]],
];
const TUSSENKABELS = [2.6, 3.8, 5.0].map((z): [number, number][] => [[-2.6, z], [-4.1, z], [-4.1, -3.0], [-2.9, -3.0]]);

/* Batterij en laadplein zitten achter de hoofdmeter en lopen daarom langs de weg terug naar die meter */
const BATTERIJKABEL: [number, number][] = [[5.3, -0.35], [5.3, -1.25], [-2.9, -1.25], [-2.9, -3.0]];
const LAADKABEL: [number, number][] = [[10.6, 2.3], [10.6, -1.25], [-2.9, -1.25], [-2.9, -3.0]];

/* ---------- scène ---------- */
export default function TerreinScene({ geselecteerd, kies, beweging, draaien, wolkjes }: SceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      frameloop={beweging ? "always" : "demand"}
      onPointerMissed={() => kies(null)}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: draaien ? "none" : "pan-y" }}
    >
      <Camera />
      <hemisphereLight args={["#ffffff", "#d5dbe6", 2.3]} />
      <directionalLight
        position={[8, 14, 6]}
        intensity={2.3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <directionalLight position={[-10, 6, -8]} intensity={0.35} color="#dfeaff" />

      <group position={[-MIDDEN, 0, -0.6]}>
        <Plaat />
        <Gebouw pos={[-8, -3.2]} maat={[1.9, 4.4, 1.8]} />
        <Gebouw pos={[-5.9, -3.6]} maat={[1.6, 2.9, 1.5]} />
        <Gebouw pos={[-7.3, -0.6]} maat={[2.4, 1.9, 1.6]} />
        <Netstation beweging={beweging} />
        <Fabriek beweging={beweging} />
        <Zonnepark />
        <Batterij beweging={beweging} />
        <Laadplein />
        <Windturbine pos={[6.9, -4.3]} beweging={beweging} start={0.3} />
        <Windturbine pos={[10.6, -3.8]} beweging={beweging} start={1.4} />
        <Boom pos={[-9.2, 1.4]} />
        <Boom pos={[-8.4, 2.4]} s={0.8} />
        <Boom pos={[-9.3, 4.6]} s={1.1} />
        <Boom pos={[2.3, -5.4]} s={0.9} />
        <Boom pos={[-3.2, -5.0]} />
        <Boom pos={[9.9, 6.6]} s={0.8} />
        <Boom pos={[14.2, -4.6]} />
        <Boom pos={[15.4, -3.8]} s={0.8} />
        <Boom pos={[16.8, 6.6]} s={0.9} />

        {/* kabels: meters → netstation */}
        <Kabel punten={HOOFDKABEL} beweging={beweging} />
        <Kabel punten={BATTERIJKABEL} beweging={beweging} snelheid={0.16} verschuiving={0.1} />
        <Kabel punten={LAADKABEL} beweging={beweging} snelheid={0.12} verschuiving={0.3} />
        <Kabel punten={KANTOORKABEL} beweging={beweging} verschuiving={0.15} />
        <Kabel punten={PRODUCTIEKABEL} beweging={beweging} verschuiving={0.4} />
        <Kabel punten={WINDKABEL} beweging={beweging} verschuiving={0.2} />
        {TURBINEKABELS.map((punten, i) => (
          <Kabel key={i} punten={punten} beweging={beweging} verschuiving={i * 0.17} />
        ))}
        {[2.6, 3.8, 5.0].map((z, i) => (
          <Kabel
            key={z}
            punten={TUSSENKABELS[i]}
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
