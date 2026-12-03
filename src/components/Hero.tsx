import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { useCinema } from './cinema/CinemaContext'
import { CelestialTargets } from './cinema/CelestialTargets'
import optics from './OrbitalOptics.module.css'
import styles from './Hero.module.css'

const copy = {
  bg: {
    eyebrow: 'Софтуерно студио', title: 'Софтуер', emphasis: 'по поръчка.',
    lead: 'Разработваме уеб платформи, онлайн магазини и вътрешни системи. Свързваме ги със софтуера, с който екипът ви вече работи.',
    contact: 'Обсъдете проект', demo: 'Вижте примера', stack: 'Технологии',
    camera: 'Гледна точка', panorama: 'Панорама', horizon: 'Черна дупка', planet: 'Планета и луна',
    comet: 'Пуснете комета', play: 'Пуснете движението', pause: 'Спрете движението',
    theater: 'Кинорежим', exit: 'Изход', close: 'Изход от кинорежима',
    explore: 'Изберете небесно тяло със знак +.',
    drag: 'Плъзнете или използвайте стрелките, за да завъртите камерата. Изберете небесно тяло, за да го раздвижите.',
  },
  en: {
    eyebrow: 'Software engineering studio', title: 'Custom', emphasis: 'software.',
    lead: 'We build web platforms, online stores and internal tools, and connect them to the software your team already uses.',
    contact: 'Discuss a project', demo: 'Explore the demo', stack: 'Technologies',
    camera: 'Camera angle', panorama: 'Panorama', horizon: 'Black hole', planet: 'Planet and moon',
    comet: 'Launch a comet', play: 'Play motion', pause: 'Pause motion',
    theater: 'Theater mode', exit: 'Exit', close: 'Exit theater mode',
    explore: 'Select a celestial body marked with a +.',
    drag: 'Drag or use the arrow keys to turn the camera. Select a celestial body to set it in motion.',
  },
}

type Labels = typeof copy.bg
const views = ['panorama', 'horizon', 'planet'] as const
const technologies = ['.NET', 'React', 'PostgreSQL', 'Docker']

// The camera, comet and transport glyphs keep their meaning in the compact controls.
const glyphs = {
  camera: <><ellipse cx="12" cy="12" rx="10" ry="4.1" transform="rotate(-34 12 12)" /><circle cx="12" cy="12" r="2" /></>,
  comet: <><path d="M19 3 9 12M21 7l-6 5M12 2 7 8"/><circle cx="7.2" cy="16.2" r="3.7" /></>,
  play: <path d="m8 5 10 7-10 7z" />,
  pause: <><path d="M8.5 5.5v13M15.5 5.5v13" strokeWidth="2.6" /></>,
  expand: <path d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  down: <path d="m7 10 5 5 5-5" />,
}

function Glyph({ name }: { name: keyof typeof glyphs }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {glyphs[name]}
    </svg>
  )
}

interface FilmControlsProps {
  labels: Labels
  inTheater?: boolean
  openButtonRef?: RefObject<HTMLButtonElement>
}

function FilmControls({ labels, inTheater = false, openButtonRef }: FilmControlsProps) {
  const { view, setView, playing, togglePlaying, launchComet, setTheater } = useCinema()

  return (
    <div className={optics.rail}>
      {inTheater && (
        <div className={optics.angles} role="group" aria-label={labels.camera}>
          {views.map((angle) => (
            <button type="button" key={angle} className={optics.angle} aria-pressed={view === angle} onClick={() => setView(angle)}>
              {labels[angle]}
            </button>
          ))}
        </div>
      )}
      <label className={`${optics.selector} ${inTheater ? optics.compactSelector : ''}`}>
        <Glyph name="camera" />
        <select
          aria-label={labels.camera}
          value={view}
          onChange={({ currentTarget }) => {
            const next = views.find((angle) => angle === currentTarget.value)
            if (next) setView(next)
          }}
        >
          {views.map((angle) => <option key={angle} value={angle}>{labels[angle]}</option>)}
        </select>
        <Glyph name="down" />
      </label>
      <button className={optics.comet} type="button" title={labels.comet} aria-label={labels.comet} onClick={launchComet} disabled={!playing}>
        <Glyph name="comet" /><span>{labels.comet}</span>
      </button>
      <button className={optics.transport} type="button" title={playing ? labels.pause : labels.play} aria-label={playing ? labels.pause : labels.play} onClick={togglePlaying}>
        <Glyph name={playing ? 'pause' : 'play'} />
      </button>
      {!inTheater && (
        <button ref={openButtonRef} className={optics.expand} aria-haspopup="dialog" type="button" onClick={() => setTheater(true)}>
          <Glyph name="expand" /><span>{labels.theater}</span>
        </button>
      )}
    </div>
  )
}

export function Hero() {
  const { lang } = useI18n()
  const t = copy[lang]
  const { theater, setTheater, ready } = useCinema()
  const dialog = useRef<HTMLDialogElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (theater && !element.open) element.showModal()
    if (!theater && element.open) {
      element.close()
      openButton.current?.focus({ preventScroll: true })
    }
  }, [theater])

  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-title" data-theater={theater}>
      <div className={styles.stage}>
        <CelestialTargets className={styles.skyTargets} />
        <div className={`container ${styles.foreground}`}>
          <div className={styles.copy}>
            <p className={styles.kicker}>{t.eyebrow}</p>
            <h1 id="hero-title" className={styles.title}>{t.title} <em>{t.emphasis}</em></h1>
            <p className={styles.lead}>{t.lead}</p>
            <div className={styles.ctas}>
              <a href="#contact" className={styles.contact}>{t.contact}</a>
              <a href="#work" className={styles.demo}><Glyph name="play" />{t.demo}</a>
            </div>
          </div>
          {ready && (
            <div className={styles.controls}>
              <p className={styles.explore}>{t.explore}</p>
              <FilmControls labels={t} openButtonRef={openButton} />
            </div>
          )}
        </div>
      </div>
      <div className={styles.stack}>
        <div className={`container ${styles.stackInner}`}>
          <a href="#technologies" className={styles.stackTitle}>{t.stack}</a>
          <ul className={styles.stackList}>
            {technologies.map((name) => <li key={name}><a href="#technologies">{name}</a></li>)}
          </ul>
        </div>
      </div>
      <dialog
        ref={dialog}
        className={optics.theater}
        aria-labelledby="cinema-title"
        aria-describedby="cinema-navigation"
        onCancel={(event) => { event.preventDefault(); setTheater(false) }}
      >
        <div className={optics.theaterTop}>
          <h2 id="cinema-title" className={optics.title}>{t.theater}</h2>
          <button type="button" className={optics.exit} aria-label={t.close} onClick={() => setTheater(false)}>
            <Glyph name="close" />{t.exit}
          </button>
        </div>
        {theater && <CelestialTargets className={optics.theaterTargets} />}
        <div className={optics.console}>
          <p id="cinema-navigation" className={optics.hint}>{t.drag}</p>
          <FilmControls labels={t} inTheater />
        </div>
      </dialog>
    </section>
  )
}
