/*
    WebGLFallback.tsx

    Accessible Atomic Age SVG fallback and React ErrorBoundary for WebGL failures.

    Responsibilities

    - Detect WebGL context availability gracefully
    - Catch runtime Canvas/shader exceptions without crashing the page
    - Present a cohesive static orbital world emblem if 3D is unavailable
*/

import React from 'react';
import { getDirectoryProducts } from '../../config/products';

// =====================================
// Static Fallback Presentation
// =====================================

export function WebGLFallback({ message }: { message?: string }) {
  const products = getDirectoryProducts().filter((p) => p.routing.internalRoute);

  return (
    <div className="webgl-fallback" role="region" aria-label="LANZAR Orbital Emblem">
      <svg
        className="webgl-fallback-svg"
        viewBox="0 0 420 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="planetGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#0b4e63" />
          </radialGradient>
        </defs>
        <ellipse
          cx="210"
          cy="160"
          rx="168"
          ry="64"
          transform="rotate(-22 210 160)"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeOpacity="0.65"
        />
        <ellipse
          cx="210"
          cy="160"
          rx="145"
          ry="92"
          transform="rotate(28 210 160)"
          stroke="#f5c444"
          strokeWidth="1.25"
          strokeOpacity="0.32"
        />
        <circle cx="210" cy="160" r="82" fill="url(#planetGrad)" />
        <path
          d="M158 128 C178 110, 218 114, 232 138 C218 156, 178 158, 158 128Z"
          fill="#f3e3c3"
        />
        <path
          d="M214 176 C236 164, 266 172, 272 194 C252 214, 224 210, 214 176Z"
          fill="#e68c5c"
        />
        <circle cx="352" cy="108" r="10" fill="#f46b45" />
        <circle cx="352" cy="108" r="16" stroke="#f5c444" strokeWidth="1.5" strokeOpacity="0.7" />
      </svg>
      <h2 className="webgl-fallback-title">LANZAR — LAUNCH BIGGER.</h2>
      <p className="webgl-fallback-copy">
        {message ??
          'Interactive 3D view requires WebGL. You can still explore LANZAR destinations directly.'}
      </p>
      <nav className="webgl-fallback-links" aria-label="LANZAR Destinations">
        {products.map((p) => (
          <a key={p.id} href={p.routing.internalRoute!.endsWith('/') ? p.routing.internalRoute! : `${p.routing.internalRoute!}/`}>
            {p.name}
          </a>
        ))}
        <a href="/services/">Services</a>
        <a href="/about/">About LANZAR</a>
        <a href="/blog/">Field Notes</a>
        <a href="/contact/">Contact</a>
        <a href="/privacy/">Privacy (Draft)</a>
        <a href="/terms/">Terms (Draft)</a>
      </nav>
    </div>
  );
}

// =====================================
// Error Boundary
// =====================================

interface BoundaryState {
  hasError: boolean;
}

export class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('[LANZAR Orbital] WebGL boundary caught error:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return <WebGLFallback />;
    }
    return this.props.children;
  }
}

// =====================================
// Capability Detection
// =====================================

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}
