'use client'

import { Suspense, lazy, useRef, useCallback, useEffect, useState } from 'react'
import type { Application } from '@splinetool/runtime'
import robotMascotFallback from '@/assets/robot-mascot.png'

const Spline = lazy(() => import('@splinetool/react-spline'))

interface SplineSceneProps {
  scene: string
  className?: string
  /** When false, pauses pointer tracking off-home without resetting Spline play mode. */
  active?: boolean
}

function isLowSpecDevice(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true
  const cores = navigator.hardwareConcurrency
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  if (typeof cores === 'number' && cores <= 2) return true
  if (typeof mem === 'number' && mem <= 2) return true
  return false
}

function hasWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * SplineScene wraps the Spline canvas and keeps the 3D robot responsive across
 * all hardware tiers:
 * - Clamps WebGL pixelRatio (<= 1.5 standard, 1.0 on low-spec) to prevent Retina fill-rate lag.
 * - Throttles cursor look-at pointermove relays (~30fps & >= 4px delta) and disables them on ultra-low-spec devices.
 * - Falls back cleanly to a lightweight mascot visual when WebGL is unavailable.
 */
export function SplineScene({ scene, className, active = true }: SplineSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const activeRef = useRef(active)
  const relayCleanupRef = useRef<(() => void) | null>(null)
  const [webglReady] = useState<boolean>(() => hasWebGLSupport())
  const [lowSpec] = useState<boolean>(() => isLowSpecDevice())

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    return () => {
      relayCleanupRef.current?.()
      relayCleanupRef.current = null
    }
  }, [])

  const handleLoad = useCallback(
    (splineApp: Application) => {
      const canvas = splineApp?.canvas as HTMLCanvasElement | undefined
      if (!canvas) return
      canvasRef.current = canvas

      // Clamp WebGL pixel ratio so Retina / mobile screens don't render 4x-9x pixels per frame
      try {
        const renderer = (splineApp as unknown as {
          _renderer?: { setPixelRatio?: (ratio: number) => void }
        })._renderer
        if (renderer?.setPixelRatio) {
          const maxRatio = lowSpec ? 1 : 1.5
          const targetRatio = Math.min(window.devicePixelRatio || 1, maxRatio)
          renderer.setPixelRatio(targetRatio)
        }
      } catch {
        // Ignore if internal renderer layout differs
      }

      // Skip continuous mouse raycasting on ultra-low-spec or reduced-motion devices
      if (lowSpec) return

      let rafId: number | null = null
      let latestEvent: PointerEvent | null = null
      let lastDispatchedAt = 0
      let lastX = -9999
      let lastY = -9999

      const dispatchRelay = (now: number) => {
        if (!latestEvent || !canvas || !activeRef.current) {
          rafId = null
          return
        }
        // Cap look-at raycasts to ~30fps (32ms) so low-end CPUs stay responsive
        if (now - lastDispatchedAt < 32) {
          rafId = requestAnimationFrame(dispatchRelay)
          return
        }
        const e = latestEvent
        lastDispatchedAt = now
        lastX = e.clientX
        lastY = e.clientY
        canvas.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: false,
            cancelable: false,
            clientX: e.clientX,
            clientY: e.clientY,
            screenX: e.screenX,
            screenY: e.screenY,
            movementX: e.movementX,
            movementY: e.movementY,
            pointerId: e.pointerId,
            pointerType: e.pointerType,
            isPrimary: e.isPrimary,
            pressure: e.pressure,
            buttons: e.buttons,
          })
        )
        rafId = null
      }

      const relay = (e: PointerEvent) => {
        if (!activeRef.current) return
        if (Math.abs(e.clientX - lastX) < 4 && Math.abs(e.clientY - lastY) < 4) {
          return
        }
        latestEvent = e
        if (rafId === null) {
          rafId = requestAnimationFrame(dispatchRelay)
        }
      }

      window.addEventListener('pointermove', relay, { passive: true })

      relayCleanupRef.current = () => {
        if (rafId !== null) cancelAnimationFrame(rafId)
        window.removeEventListener('pointermove', relay)
      }
    },
    [lowSpec]
  )

  if (!webglReady) {
    return (
      <div className={`${className || ''} flex items-center justify-center`} style={{ width: '100%', height: '100%' }}>
        <img
          src={robotMascotFallback}
          alt="Neyveli Navigator AI Robot"
          className="max-h-[70vh] w-auto object-contain opacity-85 select-none pointer-events-none"
        />
      </div>
    )
  }

  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-white/40 text-sm tracking-widest uppercase animate-pulse">
              Loading 3D Scene…
            </span>
          </div>
        }
      >
        <Spline scene={scene} className={className} onLoad={handleLoad} />
      </Suspense>
    </div>
  )
}
