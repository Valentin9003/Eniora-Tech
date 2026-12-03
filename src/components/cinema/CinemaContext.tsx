import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { InteractiveWorld } from './types'
import { mountCinema } from './mountCinema'
import styles from './Cinema.module.css'

interface CinemaControls {
  ready: boolean
  playing: boolean
  togglePlaying: () => void
  activate: (world: InteractiveWorld) => void
  deflect: () => boolean
  theater: boolean
  setTheater: (opened: boolean) => void
}
const CinemaContext = createContext<CinemaControls | null>(null)

export function CinemaProvider({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const controller = useRef<ReturnType<typeof mountCinema> | null>(null)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [theater, setTheaterState] = useState(false)

  useEffect(() => {
    if (!canvas.current || !overlay.current) return
    const mounted = mountCinema(canvas.current, overlay.current, setPlaying, setReady)
    controller.current = mounted
    return () => {
      mounted.destroy()
      controller.current = null
      delete document.documentElement.dataset.cinemaTheater
    }
  }, [])

  const setTheater = useCallback((open: boolean) => {
    document.documentElement.dataset.cinemaTheater = String(open)
    controller.current?.setTheater(open)
    setTheaterState(open)
  }, [])
  return (
    <CinemaContext.Provider value={{
      playing, ready, theater, setTheater,
      togglePlaying: () => controller.current?.togglePlaying(),
      activate: world => controller.current?.activate(world),
      deflect: () => controller.current?.deflect() ?? false,
    }}>
      <div className={styles.space} aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <div ref={overlay} className={styles.feedback} aria-hidden="true" />
      {children}
    </CinemaContext.Provider>
  )
}

export function useCinema() {
  const controls = useContext(CinemaContext)
  if (!controls) throw new Error('CinemaProvider is required')
  return controls
}
