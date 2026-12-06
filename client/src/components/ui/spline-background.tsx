'use client'

import { useEffect, useState } from 'react'
import { useLocation } from 'wouter'
import { SplineScene } from '@/components/ui/splite'
import { Spotlight } from '@/components/ui/spotlight'

/**
 * Full-screen background with Spotlight.
 * The interactive 3D robot loads once when visiting Home ('/') and stays mounted
 * (hidden & paused off-home) so returning to the main page never reloads it.
 */
const SplineBackground = () => {
  const [location] = useLocation()
  const isHome = location === '/'
  const [hasLoadedSpline, setHasLoadedSpline] = useState(isHome)

  useEffect(() => {
    if (isHome) {
      setHasLoadedSpline(true)
    }
  }, [isHome])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-black"
    >
      {/* Soft animated spotlight */}
      <Spotlight
        className="-top-40 left-1/2 -translate-x-1/2 md:-top-20"
        fill="#5eead4"
      />

      {/* 3D scene — loaded once on home entry and paused/hidden on subpages */}
      {hasLoadedSpline && (
        <div
          className={`absolute inset-0 pointer-events-none flex items-center justify-center ${
            isHome ? 'opacity-100 visible' : 'opacity-0 invisible'
          }`}
        >
          <SplineScene
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            active={isHome}
            className="w-full h-full"
          />
        </div>
      )}

      {/* Readability overlays — pointer-events-none so clicks pass through to UI cards */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-black/70" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
    </div>
  )
}

export default SplineBackground
