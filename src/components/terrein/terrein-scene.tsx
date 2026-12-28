"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  data: "#0f8fb8", // opwek, ontladen en teruglevering
  verbruik: "#e8641b", // afname, verbruik en laden
  mast: "#8a97ad",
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
  const zoom = Math.min(size.width / 34.8, size.height / 22.5);
  return <OrthographicCamera makeDefault position={[13, 12, 15]} zoom={zoom} near={-50} far={200} />;
}

/* ---------- energiecyclus: helft van de tijd overschot, helft tekort ----------
   Overschot: batterij laadt en het terrein levert terug aan het net.
   Tekort: batterij ontlaadt en het terrein neemt af van het net. */
const CYCLUS = 26; // seconden
function energie(t: number) {
  const f = (t % CYCLUS) / CYCLUS;
  const totWissel = Math.min(f % 0.5, 0.5 - (f % 0.5)) * CYCLUS;
  return {
    overschot: f < 0.5,
    /** 0 rond het omslagpunt, zodat schichten uitdoven voor ze van richting wisselen */
    sterkte: Math.min(1, totWissel / 0.8),
    /** laadstand van de batterij, 0 tot 1 */
    batterij: 0.55 - 0.45 * Math.cos(f * Math.PI * 2),
  };
}
const STILSTAND = 5; // moment dat we tonen als beweging uit staat

/* ---------- ondergrond: loopt van x = -10,5 tot 17,6 ---------- */
const BREEDTE = 28.1;
const MIDDEN = 3.55;
const DIEPTE = 19.5; // z = -12 tot 7,5
const MIDDEN_Z = -2.25;

function Plaat() {
  return (
    <group>
      <RoundedBox args={[BREEDTE, 0.5, DIEPTE]} radius={0.25} position={[MIDDEN, -0.25, MIDDEN_Z]} receiveShadow>
        <meshStandardMaterial color={KLEUR.plaat} roughness={0.95} />
      </RoundedBox>
      <mesh position={[MIDDEN, -0.62, MIDDEN_Z]}>
        <boxGeometry args={[BREEDTE - 0.4, 0.3, DIEPTE - 0.4]} />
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
    const vol = energie(beweging ? clock.elapsedTime : STILSTAND).batterij;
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

/* ---------- netbeheerder: onderstation en hoogspanningsmasten achter het Metricon-blok ---------- */
const MASTEN = [-8.4, 0, 8.4, 16.4];
const MAST_Z = -10.4;
const ARMEN: [number, number][] = [[2.9, 1.15], [3.7, 0.85]]; // hoogte, halve breedte

function Mast({ x }: { x: number }) {
  const lijnen = useMemo(() => {
    const p: [number, number, number][] = [];
    const breed = (y: number) => 0.5 - (0.4 * y) / 4.3;
    const hoeken = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    hoeken.forEach(([a, b]) => p.push([a * breed(0), 0, b * breed(0)], [a * breed(4.3), 4.3, b * breed(4.3)]));
    const hoogtes = [0, 1.1, 2.1, 2.9, 3.7];
    hoogtes.slice(1).forEach((y, i) => {
      const o = hoogtes[i];
      hoeken.forEach(([a, b], k) => {
        const [c, d] = hoeken[(k + 1) % 4];
        p.push([a * breed(o), o, b * breed(o)], [c * breed(y), y, d * breed(y)]);
        p.push([a * breed(y), y, b * breed(y)], [c * breed(y), y, d * breed(y)]);
      });
    });
    ARMEN.forEach(([y, l]) =>
      [-1, 1].forEach((k) => p.push([0, y, 0], [0, y, k * l], [0, y + 0.35, 0], [0, y, k * l], [0, y, k * l], [0, y - 0.2, k * l])),
    );
    return p;
  }, []);
  return (
    <group position={[x, 0, MAST_Z]}>
      <Line points={lijnen} segments color={KLEUR.mast} lineWidth={1.6} />
    </group>
  );
}

function Netbeheerder() {
  // Label pas tonen als de canvas gekoppeld is; anders wist drei het bij de eerste opbouw
  const [klaar, setKlaar] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setKlaar(true), 300);
    return () => clearTimeout(t);
  }, []);
  const draden = useMemo(() => {
    const uit: [number, number, number][][] = [];
    for (let m = 1; m < MASTEN.length; m++)
      ARMEN.forEach(([y, l]) =>
        [-1, 1].forEach((k) => {
          const a = MASTEN[m - 1];
          const b = MASTEN[m];
          uit.push(
            Array.from({ length: 13 }, (_, i) => {
              const f = i / 12;
              return [a + (b - a) * f, y - 0.2 - 2.2 * f * (1 - f), MAST_Z + k * l];
            }),
          );
        }),
      );
    // aftakking van de middelste mast naar het onderstation
    [-0.5, 0, 0.5].forEach((x) => uit.push([[0, 2.7, MAST_Z + 1.15], [x * 0.6, 1.95, -8.9], [x, 1.62, -8]]));
    return uit;
  }, []);
  return (
    <group>
      {MASTEN.map((x) => (
        <Mast key={x} x={x} />
      ))}
      {draden.map((d, i) => (
        <Line key={i} points={d} color={KLEUR.mast} lineWidth={1} />
      ))}
      {/* onderstation */}
      <group position={[0, 0, -7.8]}>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[3.4, 0.06, 2]} />
          <meshStandardMaterial color="#c9d0dc" />
        </mesh>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 1.1, 1.1]} />
          <meshStandardMaterial color="#8492a9" />
        </mesh>
        {/* koelribben */}
        {[-0.7, -0.42, -0.14, 0.14, 0.42, 0.7].map((x) => (
          <mesh key={x} position={[x, 0.58, 0.6]}>
            <boxGeometry args={[0.08, 0.8, 0.12]} />
            <meshStandardMaterial color="#6c7a92" />
          </mesh>
        ))}
        {[-0.5, 0, 0.5].map((x) => (
          <mesh key={x} position={[x, 1.38, -0.1]} castShadow>
            <cylinderGeometry args={[0.06, 0.09, 0.48, 10]} />
            <meshStandardMaterial color="#55607a" />
          </mesh>
        ))}
        {klaar && (
          <Html position={[0, 2.1, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
            <span className="hidden whitespace-nowrap rounded-full border border-lijn bg-vlak px-2.5 py-1 text-xs font-medium text-tekst sm:block">
              Netbeheerder
            </span>
          </Html>
        )}
      </group>
    </group>
  );
}

/* ---------- kabels met bliksemschichten ----------
   De punten staan altijd in de richting van de stroom. */
type Soort = "opwek" | "verbruik" | "batterij" | "net";
const SNELHEID = 1.25; // eenheden per seconde, voor alle kabels gelijk
/** Gedeelde herhaalafstand: schichten op een gezamenlijk stuk kabel houden zo altijd dezelfde tussenruimte */
const RITME = 20;

function Kabel({ punten, beweging, soort, aantal = 1, verschuiving = 0 }: {
  punten: [number, number][];
  beweging: boolean;
  /** batterij: punten lopen naar de batterij toe; net: punten lopen van het net naar het terrein */
  soort: Soort;
  aantal?: number;
  verschuiving?: number;
}) {
  const p3 = useMemo(() => punten.map(([x, z]) => new THREE.Vector3(x, 0.04, z)), [punten]);
  const lengtes = useMemo(() => {
    const l = [0];
    for (let i = 1; i < p3.length; i++) l.push(l[i - 1] + p3[i].distanceTo(p3[i - 1]));
    return l;
  }, [p3]);
  const totaal = lengtes[lengtes.length - 1];
  const schichten = useRef<THREE.Group>(null);
  const materiaal = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  useFrame(({ clock }) => {
    if (!schichten.current) return;
    const tijd = beweging ? clock.elapsedTime : STILSTAND;
    const { overschot, sterkte } = energie(tijd);
    // De batterij verbruikt bij overschot (laden); het net levert juist bij tekort
    const wisselt = soort === "batterij" || soort === "net";
    const heen = soort === "batterij" ? overschot : soort === "net" ? !overschot : true;
    const kleur = soort === "verbruik" || (wisselt && heen) ? KLEUR.verbruik : KLEUR.data;
    schichten.current.children.forEach((c, i) => {
      const weg = (((tijd * SNELHEID) / RITME + verschuiving + i / aantal) % 1) * RITME;
      c.visible = weg < totaal;
      if (!c.visible) return;
      const t = heen ? weg : totaal - weg;
      let k = 1;
      while (k < lengtes.length - 1 && lengtes[k] < t) k++;
      c.position.lerpVectors(p3[k - 1], p3[k], (t - lengtes[k - 1]) / (lengtes[k] - lengtes[k - 1] || 1));
      c.position.y = 0.34;
      // zacht opkomen en verdwijnen aan de uiteinden
      const rand = Math.min(1, Math.min(weg, totaal - weg) / 0.45);
      c.scale.setScalar(Math.max(0.001, rand * (wisselt ? sterkte : 1)));
      materiaal.current[i]?.color.set(kleur);
    });
  });

  return (
    <group>
      <Line points={p3} color={KLEUR.kabel} lineWidth={2.2} />
      <group ref={schichten}>
        {Array.from({ length: aantal }, (_, i) => (
          <Billboard key={i}>
            <mesh geometry={BLIKSEM} scale={0.3}>
              <meshBasicMaterial ref={(m) => { materiaal.current[i] = m; }} toneMapped={false} />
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
            <p className="pr-5 text-xs text-accent-tekst">{info.plek}</p>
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

/* Vaste kabelroutes, in de richting van de stroom */
type Route = { punten: [number, number][]; soort: Soort; aantal?: number; verschuiving?: number };
const ROUTES: Route[] = [
  // netbeheerder ↔ Metricon-blok
  { soort: "net", punten: [[0, -7.2], [0, -4.35]], aantal: 4 },
  // verbruik: blok → hoofdmeter → kantoren, productielijnen en laadplein
  { soort: "verbruik", punten: [[-1.0, -3.0], [-2.9, -3.0]], aantal: 3, verschuiving: 1.9 / RITME },
  { soort: "verbruik", punten: [[-2.9, -3.0], [-5.05, -3.0]], aantal: 2, verschuiving: 1 / 6 },
  ...[2.6, 3.8, 5.0].map((z, i): Route => ({
    soort: "verbruik",
    punten: [[-2.9, -3.0], [-4.1, -3.0], [-4.1, z], [-2.6, z]],
    verschuiving: i / 3,
  })),
  { soort: "verbruik", punten: [[-2.9, -3.0], [-2.9, -1.25], [10.6, -1.25], [10.6, 2.3], [11.45, 2.3]], aantal: 2, verschuiving: 0.08 },
  // batterij, achter de hoofdmeter
  { soort: "batterij", punten: [[-2.9, -3.0], [-2.9, -1.25], [5.3, -1.25], [5.3, -0.35]], aantal: 2, verschuiving: 0.33 },
  // opwek: zonnepark en windmolens → blok, met gelijkmatig verdeelde aankomst
  { soort: "opwek", punten: [[4.4, 0.9], [4.4, -3.0], [1.0, -3.0]], verschuiving: 7.3 / RITME },
  { soort: "opwek", punten: [[6.9, -4.3], [6.9, -3.0], [1.0, -3.0]], verschuiving: 1 / 3 + 7.2 / RITME },
  { soort: "opwek", punten: [[10.6, -3.8], [10.6, -3.0], [1.0, -3.0]], verschuiving: 2 / 3 + 10.4 / RITME },
];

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
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />
      <directionalLight position={[-10, 6, -8]} intensity={0.35} color="#dfeaff" />

      <group position={[-MIDDEN, 0, -MIDDEN_Z - 0.1]}>
        <Plaat />
        <Gebouw pos={[-8, -3.2]} maat={[1.9, 4.4, 1.8]} />
        <Gebouw pos={[-5.9, -3.6]} maat={[1.6, 2.9, 1.5]} />
        <Gebouw pos={[-7.3, -0.6]} maat={[2.4, 1.9, 1.6]} />
        <Netstation beweging={beweging} />
        <Netbeheerder />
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
        <Boom pos={[-5.6, -7.6]} s={1.1} />
        <Boom pos={[-4.6, -8.4]} s={0.8} />
        <Boom pos={[4.6, -7.4]} />
        <Boom pos={[12.4, -8]} s={1.1} />
        <Boom pos={[13.4, -7.2]} s={0.8} />
        <Boom pos={[15.4, -3.8]} s={0.8} />
        <Boom pos={[16.8, 6.6]} s={0.9} />

        {ROUTES.map((route, i) => (
          <Kabel key={i} {...route} beweging={beweging} />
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
