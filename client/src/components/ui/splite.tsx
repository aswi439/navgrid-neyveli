'use client'

import { Suspense, lazy, useRef, useCallback, useEffect } from 'react'
import type { Application } from '@splinetool/runtime'

const Spline = lazy(() => import('@splinetool/react-spline'))

interface SplineSceneProps {
  scene: string
  className?: string
  /** When false, pauses pointer tracking off-home without resetting Spline play mode. */
  active?: boolean
}

/**
 * SplineScene wraps the Spline canvas and ensures the robot's look-at tracking
 * follows the cursor with requestAnimationFrame throttling for smooth 60fps performance.
 *
 * Note: Intentionally avoids calling `splineApp.stop()` / `play()` across route switches
 * because Spline's runtime `stop()` exits play mode and `play()` re-triggers all `Start`
 * entrance animations from scratch on return. Keeping `renderOnDemand` (default true) with
 * pointer relay gated by `active` keeps off-home overhead minimal while preserving state.
 */
export function SplineScene({ scene, className, active = true }: SplineSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const activeRef = useRef(active)
  const relayCleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    return () => {
      relayCleanupRef.current?.()
      relayCleanupRef.current = null
    }
  }, [])

  const handleLoad = useCallback((splineApp: Application) => {
    const canvas = splineApp?.canvas as HTMLCanvasElement | undefined
    if (!canvas) return
    canvasRef.current = canvas

    let rafId: number | null = null
    let latestEvent: PointerEvent | null = null

    const dispatchRelay = () => {
      if (!latestEvent || !canvas || !activeRef.current) {
        rafId = null
        return
      }
      const e = latestEvent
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
  }, [])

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
