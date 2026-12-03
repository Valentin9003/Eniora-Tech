import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createTargetLayers } from './bodyTargets'
import type { CelestialBody, CinemaView } from './types'
import type { mountCinema } from './mountCinema'
import styles from './Cinema.module.css'

type Controller = ReturnType<typeof mountCinema>
interface CinemaControls {
  view: CinemaView
  setView: (view: CinemaView) => void
  playing: boolean
  togglePlaying: () => void
  launchComet: () => void
  triggerBody: (body: CelestialBody) => void
  registerTargets: (host: HTMLElement) => () => void
  theater: boolean
  setTheater: (opened: boolean) => void
  ready: boolean
}
const CinemaContext = createContext<CinemaControls | null>(null)

export function CinemaProvider({ children }: { children: ReactNode }) {
  const [targets] = useState(createTargetLayers)
  const host = useRef<HTMLDivElement>(null)
  const controller = useRef<Controller | null>(null)
  const [view, setViewState] = useState<CinemaView>('panorama')
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [theater, setTheaterState] = useState(false)

  useEffect(() => {
    let cancelled = false
    import('./mountCinema').then(({ mountCinema }) => {
      if (!cancelled && host.current) controller.current = mountCinema(host.current, setPlaying, setReady, targets)
    }).catch(() => { if (!cancelled) setReady(false) })
    return () => {
      cancelled = true
      controller.current?.destroy()
      controller.current = null
      delete document.documentElement.dataset.cinemaTheater
    }
  }, [targets])

  const registerTargets = useCallback((element: HTMLElement) => {
    const unregister = targets.register(element)
    controller.current?.refreshTargets()
    return unregister
  }, [targets])

  const setView = useCallback((value: CinemaView) => {
    controller.current?.setView(value)
    setViewState(value)
  }, [])
  const setTheater = useCallback((value: boolean) => {
    document.documentElement.dataset.cinemaTheater = String(value)
    controller.current?.setTheater(value)
    setTheaterState(value)
  }, [])

  return (
    <CinemaContext.Provider value={{
      view, setView, playing, ready, theater, setTheater, registerTargets,
      triggerBody: body => controller.current?.triggerBody(body),
      togglePlaying: () => controller.current?.togglePlaying(),
      launchComet: () => controller.current?.launchComet(),
    }}>
      <div className={styles.space} aria-hidden="true">
        <div ref={host} className={styles.surface} />
      </div>
      {children}
    </CinemaContext.Provider>
  )
}

export function useCinema() {
  const controls = useContext(CinemaContext)
  if (!controls) throw new Error('CinemaProvider is required')
  return controls
}
