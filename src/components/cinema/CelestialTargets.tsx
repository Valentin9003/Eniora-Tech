import { useEffect, useRef } from 'react'
import { useI18n } from '../../i18n/I18nContext'
import { useCinema } from './CinemaContext'
import type { CelestialBody } from './types'
import styles from './CelestialTargets.module.css'

const bodies: CelestialBody[] = ['galaxy', 'galaxy', 'horizon', 'sun', 'planet', 'planet']
const labels = {
  bg: [
    ['Спирална галактика', 'Пуснете звездна вълна в спиралната галактика'],
    ['Далечна галактика', 'Пуснете звездна вълна в далечната галактика'],
    ['Черна дупка', 'Раздвижете диска на черната дупка'],
    ['Слънце', 'Предизвикайте слънчево изригване'],
    ['Планета', 'Запалете полярното сияние на планетата'],
    ['Луна', 'Раздвижете орбитата на луната'],
  ],
  en: [
    ['Spiral galaxy', 'Send a star wave through the spiral galaxy'],
    ['Distant galaxy', 'Send a star wave through the distant galaxy'],
    ['Black hole', 'Stir the disk around the black hole'],
    ['Sun', 'Trigger a solar flare'],
    ['Planet', 'Light up the aurora on the planet'],
    ['Moon', 'Set the moon’s orbit in motion'],
  ],
}

// The renderer projects the same world coordinates into each open part of the
// page and unhides only buttons whose world centers actually fall inside it.
export function CelestialTargets({ className = '' }: { className?: string }) {
  const { lang } = useI18n()
  const { ready, registerTargets, triggerBody } = useCinema()
  const viewport = useRef<HTMLDivElement>(null)
  const gesture = useRef({ x: 0, y: 0, dragging: false })

  useEffect(() => {
    if (!ready || !viewport.current) return
    return registerTargets(viewport.current)
  }, [ready, registerTargets])

  return (
    <div ref={viewport} className={`${styles.viewport} ${className}`} data-celestial-window>
      {bodies.map((body, index) => {
        const [name, action] = labels[lang][index]
        return (
          <button
            type="button"
            key={index}
            data-body={body}
            hidden
            aria-label={action}
            className={styles.body}
            onPointerDown={(event) => { gesture.current = { x: event.clientX, y: event.clientY, dragging: false } }}
            onPointerMove={(event) => {
              if (event.buttons && Math.hypot(event.clientX - gesture.current.x, event.clientY - gesture.current.y) > 9) {
                gesture.current.dragging = true
              }
            }}
            onPointerCancel={() => { gesture.current.dragging = true }}
            onClick={(event) => {
              if (event.detail === 0 || !gesture.current.dragging) triggerBody(body)
            }}
          >
            <span className={styles.targetName} aria-hidden="true">{name}</span>
          </button>
        )
      })}
    </div>
  )
}
