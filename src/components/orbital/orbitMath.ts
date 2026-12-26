/*
    orbitMath.ts

    Pure 3D geometry and orbital mechanics helpers for the LANZAR planet.

    Responsibilities

    - Shared planet radius and elliptical orbit constants
    - Spherical lat/lon placement aligned to surface normals
    - Analytical rocket orbital position, tangent, and orientation
    - Great-circle arc helpers for the elevated monorail
*/

import * as THREE from 'three';

// =====================================
// Constants
// =====================================

export const PLANET_RADIUS = 2.02;

/** Primary rocket orbit semi-major / semi-minor axes */
export const ORBIT_A = 3.38;
export const ORBIT_B = 2.66;

/** Orbital plane tilt (radians) — echoes the LANZAR ATOM logo sweep */
export const ORBIT_TILT_X = 0.48;
export const ORBIT_TILT_Z = -0.36;

/** Secondary faint decorative orbit */
export const SECONDARY_ORBIT_A = 3.82;
export const SECONDARY_ORBIT_B = 2.95;
export const SECONDARY_ORBIT_TILT_X = -0.62;
export const SECONDARY_ORBIT_TILT_Z = 0.56;

const ORBIT_EULER = new THREE.Euler(ORBIT_TILT_X, 0, ORBIT_TILT_Z, 'XYZ');
const ORBIT_QUAT = new THREE.Quaternion().setFromEuler(ORBIT_EULER);

const SECONDARY_EULER = new THREE.Euler(SECONDARY_ORBIT_TILT_X, 0.25, SECONDARY_ORBIT_TILT_Z, 'XYZ');
const SECONDARY_QUAT = new THREE.Quaternion().setFromEuler(SECONDARY_EULER);

const UP_AXIS = new THREE.Vector3(0, 1, 0);

// =====================================
// Spherical Surface Placement
// =====================================

/**
 * Converts geographic latitude/longitude (degrees) into a 3D point on a sphere.
 * lonDeg = 0 points along +Z (facing the default camera).
 */
export function latLonToVector3(
  latDeg: number,
  lonDeg: number,
  radius: number = PLANET_RADIUS,
  out: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  const cosLat = Math.cos(lat);

  out.set(
    radius * cosLat * Math.sin(lon),
    radius * Math.sin(lat),
    radius * cosLat * Math.cos(lon)
  );
  return out;
}

/**
 * Computes position and surface-normal-aligned quaternion so any landmark's
 * local +Y axis points strictly outward from the planet center.
 */
export function getSurfaceTransform(
  latDeg: number,
  lonDeg: number,
  radius: number = PLANET_RADIUS,
  embed: number = 0.035,
  yawRad: number = 0
): { position: THREE.Vector3; quaternion: THREE.Quaternion; normal: THREE.Vector3 } {
  const normal = latLonToVector3(latDeg, lonDeg, 1).normalize();
  const position = normal.clone().multiplyScalar(radius - embed);

  const alignQuat = new THREE.Quaternion().setFromUnitVectors(UP_AXIS, normal);
  if (yawRad !== 0) {
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP_AXIS, yawRad);
    alignQuat.multiply(yawQuat);
  }

  return { position, quaternion: alignQuat, normal };
}

/**
 * Generates points along a smooth great-circle arc between two lat/lon sites.
 */
export function sampleGreatCircleArc(
  latA: number,
  lonA: number,
  latB: number,
  lonB: number,
  altitude: number,
  segments: number
): THREE.Vector3[] {
  const a = latLonToVector3(latA, lonA, 1).normalize();
  const b = latLonToVector3(latB, lonB, 1).normalize();
  const dot = THREE.MathUtils.clamp(a.dot(b), -1, 1);
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let p: THREE.Vector3;
    if (sinOmega < 1e-4) {
      p = a.clone().lerp(b, t).normalize();
    } else {
      const k1 = Math.sin((1 - t) * omega) / sinOmega;
      const k2 = Math.sin(t * omega) / sinOmega;
      p = a.clone().multiplyScalar(k1).add(b.clone().multiplyScalar(k2)).normalize();
    }
    pts.push(p.multiplyScalar(altitude));
  }
  return pts;
}

// =====================================
// Orbital Trajectory Helpers
// =====================================

export function getOrbitPoint(
  theta: number,
  out: THREE.Vector3 = new THREE.Vector3(),
  a: number = ORBIT_A,
  b: number = ORBIT_B
): THREE.Vector3 {
  out.set(Math.cos(theta) * a, 0, Math.sin(theta) * b);
  out.applyQuaternion(ORBIT_QUAT);
  return out;
}

export function getSecondaryOrbitPoint(
  theta: number,
  out: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 {
  out.set(Math.cos(theta) * SECONDARY_ORBIT_A, 0, Math.sin(theta) * SECONDARY_ORBIT_B);
  out.applyQuaternion(SECONDARY_QUAT);
  return out;
}

export function getOrbitTangent(
  theta: number,
  out: THREE.Vector3 = new THREE.Vector3(),
  a: number = ORBIT_A,
  b: number = ORBIT_B
): THREE.Vector3 {
  out.set(-Math.sin(theta) * a, 0, Math.cos(theta) * b);
  out.applyQuaternion(ORBIT_QUAT).normalize();
  return out;
}

/**
 * Returns rocket orientation where local +Y (nose) points along travel direction
 * and local +X (porthole side) banks gracefully outward/upward toward viewers.
 */
export function getOrbitQuaternion(theta: number): THREE.Quaternion {
  const pos = getOrbitPoint(theta);
  const tangent = getOrbitTangent(theta);
  const radialOut = pos.clone().normalize();

  // Compute an orthogonal local basis: Y = forward tangent, X = outward, Z = binormal
  const binormal = new THREE.Vector3().crossVectors(radialOut, tangent).normalize();
  const bankedRight = new THREE.Vector3().crossVectors(tangent, binormal).normalize();

  // Slight dramatic roll tilt inward (~18 deg) for retro-rocket dynamism
  const basis = new THREE.Matrix4().makeBasis(bankedRight, tangent, binormal);
  const q = new THREE.Quaternion().setFromRotationMatrix(basis);
  const bank = new THREE.Quaternion().setFromAxisAngle(tangent, -0.28);
  return q.premultiply(bank);
}

/**
 * Maps an angle in degrees around the orbit to normalized phase [0, 1).
 */
export function normalizePhase(phase: number): number {
  return ((phase % 1) + 1) % 1;
}
