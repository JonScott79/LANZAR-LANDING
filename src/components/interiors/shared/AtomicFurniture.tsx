/*
    AtomicFurniture.tsx

    Reusable mid-century Atomic Age architectural furniture & botanical props.

    Responsibilities

    - Add warm human scale, organic curves, and hospitality atmosphere to LANZAR interiors
    - Provide MidCenturyArmchair, MidCenturyCoffeeTable, and AtomicBulletPlanter
    - Keep draw calls and triangle counts tight for smooth desktop and mobile WebGL
*/

// =====================================
// Mid-Century Sculpted Lounge Armchair
// =====================================

interface ArmchairProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  upholstery?: string;
}

export function MidCenturyArmchair({
  position,
  rotation = [0, 0, 0],
  upholstery = '#d96342'
}: ArmchairProps) {
  return (
    <group position={position} rotation={rotation}>
      {/* Four splayed tapered walnut legs with brass ferrule tips */}
      {[
        [-0.25, -0.22, -0.14, 0.16],
        [0.25, -0.22, 0.14, 0.16],
        [-0.24, 0.22, -0.12, -0.14],
        [0.24, 0.22, 0.12, -0.14]
      ].map(([x, z, rz, rx], i) => (
        <group key={i} position={[x, 0.17, z]} rotation={[rx, 0, rz]}>
          <mesh>
            <cylinderGeometry args={[0.024, 0.014, 0.36, 8]} />
            <meshStandardMaterial color="#583724" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.016, 0.013, 0.06, 8]} />
            <meshStandardMaterial color="#e0bd65" metalness={0.78} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Walnut seat cradle frame */}
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[0.62, 0.06, 0.56]} />
        <meshStandardMaterial color="#583724" roughness={0.52} />
      </mesh>

      {/* Plush seat cushion */}
      <mesh position={[0, 0.42, 0.03]}>
        <boxGeometry args={[0.58, 0.11, 0.5]} />
        <meshStandardMaterial color={upholstery} roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Gently reclined tufted backrest */}
      <mesh position={[0, 0.65, -0.2]} rotation={[-0.22, 0, 0]}>
        <boxGeometry args={[0.58, 0.44, 0.11]} />
        <meshStandardMaterial color={upholstery} roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Sculpted curved walnut armrests */}
      {[-0.31, 0.31].map((x) => (
        <group key={x} position={[x, 0.5, 0.01]}>
          <mesh>
            <boxGeometry args={[0.065, 0.045, 0.52]} />
            <meshStandardMaterial color="#6a432d" roughness={0.48} />
          </mesh>
          <mesh position={[0, -0.09, 0.2]}>
            <boxGeometry args={[0.05, 0.18, 0.055]} />
            <meshStandardMaterial color="#583724" roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.09, -0.2]}>
            <boxGeometry args={[0.05, 0.18, 0.055]} />
            <meshStandardMaterial color="#583724" roughness={0.52} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// =====================================
// Round Walnut & Brass Coffee Table + Milk-Glass Globe Lamp
// =====================================

interface CoffeeTableProps {
  position: [number, number, number];
  includeLamp?: boolean;
}

export function MidCenturyCoffeeTable({
  position,
  includeLamp = true
}: CoffeeTableProps) {
  return (
    <group position={position}>
      {/* Brass tripod legs */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.24, 0.21, Math.sin(a) * 0.24]}
            rotation={[Math.sin(a) * -0.18, 0, Math.cos(a) * 0.18]}
          >
            <cylinderGeometry args={[0.018, 0.012, 0.44, 8]} />
            <meshStandardMaterial color="#d8b25c" metalness={0.78} roughness={0.25} />
          </mesh>
        );
      })}

      {/* Round oiled walnut tabletop with brass rim */}
      <mesh position={[0, 0.43, 0]}>
        <cylinderGeometry args={[0.52, 0.5, 0.048, 28]} />
        <meshStandardMaterial color="#68412b" roughness={0.44} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.515, 0.012, 8, 32]} />
        <meshStandardMaterial color="#e0bd65" metalness={0.8} roughness={0.22} />
      </mesh>

      {/* Warm mid-century milk-glass globe lamp */}
      {includeLamp && (
        <group position={[0.14, 0.455, -0.06]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.065, 0.085, 0.06, 14]} />
            <meshStandardMaterial color="#d8b25c" metalness={0.8} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.135, 0]}>
            <sphereGeometry args={[0.1, 16, 14]} />
            <meshStandardMaterial
              color="#fff6df"
              emissive="#ffdfa0"
              emissiveIntensity={1.15}
              roughness={0.24}
            />
          </mesh>
          <pointLight
            position={[0, 0.16, 0]}
            color="#ffe5ad"
            intensity={0.95}
            distance={3.2}
            decay={2}
          />
        </group>
      )}
    </group>
  );
}

// =====================================
// Iconic 1950s White Ceramic Bullet Planter
// =====================================

interface PlanterProps {
  position: [number, number, number];
  scale?: number;
}

export function AtomicBulletPlanter({ position, scale = 1 }: PlanterProps) {
  return (
    <group position={position} scale={scale}>
      {/* Wire tripod stand */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.3;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.17, 0.24, Math.sin(a) * 0.17]}
            rotation={[Math.sin(a) * -0.14, 0, Math.cos(a) * 0.14]}
          >
            <cylinderGeometry args={[0.012, 0.01, 0.5, 6]} />
            <meshStandardMaterial color="#182230" metalness={0.62} roughness={0.32} />
          </mesh>
        );
      })}
      <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.19, 0.011, 6, 20]} />
        <meshStandardMaterial color="#d8b25c" metalness={0.78} roughness={0.25} />
      </mesh>

      {/* Cream ceramic bullet vessel */}
      <mesh position={[0, 0.43, 0]}>
        <cylinderGeometry args={[0.185, 0.135, 0.28, 18]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.28} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.29, 0]}>
        <sphereGeometry args={[0.135, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.28} metalness={0.05} />
      </mesh>
      {/* Soil disc */}
      <mesh position={[0, 0.555, 0]}>
        <cylinderGeometry args={[0.165, 0.165, 0.02, 16]} />
        <meshStandardMaterial color="#3c2d22" roughness={0.95} />
      </mesh>

      {/* Stylized mid-century architectural botanical fronds */}
      {[
        { ry: 0.2, tilt: 0.36, h: 0.62, c: '#2c7d65' },
        { ry: 1.35, tilt: 0.48, h: 0.54, c: '#358f74' },
        { ry: 2.55, tilt: 0.32, h: 0.66, c: '#276f5a' },
        { ry: 3.7, tilt: 0.45, h: 0.52, c: '#3b9b7d' },
        { ry: 4.9, tilt: 0.39, h: 0.58, c: '#2e8368' }
      ].map((leaf, i) => (
        <group key={i} position={[0, 0.56, 0]} rotation={[0, leaf.ry, 0]}>
          <mesh position={[0, leaf.h * 0.42, 0.09]} rotation={[leaf.tilt, 0, 0]} scale={[0.42, 1, 0.14]}>
            <sphereGeometry args={[leaf.h * 0.36, 8, 10]} />
            <meshStandardMaterial color={leaf.c} roughness={0.62} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
