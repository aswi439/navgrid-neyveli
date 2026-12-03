'use client'

import { Suspense, lazy, useRef, useCallback, useEffect } from 'react'
const Spline = lazy(() => import('@splinetool/react-spline'))

interface SplineSceneProps {
  scene: string
  className?: string
}

/**
 * SplineScene wraps the Spline canvas and ensures the robot's look-at tracking
 * follows the cursor with requestAnimationFrame throttling for smooth 60fps performance.
 */
export function SplineScene({ scene, className }: SplineSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const relayCleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      relayCleanupRef.current?.()
      relayCleanupRef.current = null
    }
  }, [])

  const handleLoad = useCallback((splineApp: any) => {
    const canvas = splineApp?.canvas as HTMLCanvasElement | undefined
    if (!canvas) return
    canvasRef.current = canvas

    let rafId: number | null = null
    let latestEvent: PointerEvent | null = null

    const dispatchRelay = () => {
      if (!latestEvent || !canvas) return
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
