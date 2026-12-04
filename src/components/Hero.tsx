import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { useCinema } from './cinema/CinemaContext'
import controls from './SignalControls.module.css'
import styles from './Hero.module.css'

const copy = {
  bg: {
    eyebrow: '10+ години инженерен опит', title: 'Софтуерна', emphasis: 'разработка.',
    lead: 'Проектираме сложни архитектури и разработваме корпоративен софтуер, системи в реално време и AI приложения. Свързваме бизнес процеси, данни и устройства. Поемаме целия продукт, от самостоятелен сайт до платформа с множество интеграции.',
    contact: 'Обсъдете проект', demo: 'Нашият опит',
    pulse: 'Отклони астероид', sent: 'Траекторията е променена.', pause: 'Спри движението', play: 'Пусни анимацията',
    expand: 'Разгъни', expandLabel: 'Разгъни анимацията', exit: 'Затвори', exitLabel: 'Затвори анимацията',
    sunAction: 'Изригване', earthAction: 'Земна вълна', satelliteAction: 'Сигнал от спътника',
    moonAction: 'Излитане на НЛО', shuttleAction: 'Сканиране от совалката',
    field: 'Орбитална сцена', hint: 'Плъзнете астероид. Докоснете обект за ефект или небето за звездна фигура.',
    pausedHint: 'Анимацията е на пауза. Пуснете я от бутона.',
  },
  en: {
    eyebrow: '10+ years in engineering', title: 'Custom', emphasis: 'software.',
    lead: 'We design complex architectures and build enterprise software, real-time systems and AI applications. We connect business processes, data and devices. We take responsibility for the whole product, from a standalone website to a platform with multiple integrations.',
    contact: 'Discuss a project', demo: 'Our experience',
    pulse: 'Deflect asteroid', sent: 'Trajectory changed.', pause: 'Pause motion', play: 'Play animation',
    expand: 'Expand', expandLabel: 'Expand the animation', exit: 'Close', exitLabel: 'Close the animation',
    sunAction: 'Solar flare', earthAction: 'Earth wave', satelliteAction: 'Satellite signal',
    moonAction: 'Launch UFO', shuttleAction: 'Shuttle scan',
    field: 'Orbital scene', hint: 'Swipe an asteroid. Tap an object for an effect or the sky for a new star pattern.',
    pausedHint: 'The animation is paused. Press Play to start it.',
  },
}

type Labels = typeof copy.bg
const glyphs = {
  asteroid: <><path d="m14 4 3-1 4 3 1 4-4 3-4-1-2-4zM10 10l-6 6m7-2-7 7m11-6-3 3" /><path d="m16 6 2 1" /></>,
  play: <path d="m9 5 10 7-10 7z" />,
  pause: <path d="M8.5 5v14m7-14v14" strokeWidth="2.4" />,
  expand: <path d="M10 4H4v6m10-6h6v6M4 14v6h6m4 0h6v-6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  experience: <path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" />,
}

function Glyph({ name }: { name: keyof typeof glyphs }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{glyphs[name]}</svg>
}

function SignalControls({ labels, openButton }: { labels: Labels; openButton?: RefObject<HTMLButtonElement> }) {
  const { deflect, playing, togglePlaying, setTheater } = useCinema()
  const [pulseCount, setPulseCount] = useState(0)

  function pulse() {
    if (deflect()) setPulseCount(count => count + 1)
  }

  return (
    <div className={controls.rail} data-signal-controls data-signal-ignore>
      <button className={controls.pulse} type="button" onClick={playing ? pulse : togglePlaying}>
        <span aria-hidden="true" key={pulseCount} className={playing && pulseCount ? controls.sent : undefined}><Glyph name={playing ? 'asteroid' : 'play'} /></span>
        {playing ? labels.pulse : labels.play}
      </button>
      {playing && (
        <button className={controls.motion} type="button" title={labels.pause} aria-label={labels.pause} onClick={togglePlaying}>
          <Glyph name="pause" />
        </button>
      )}
      {openButton && (
        <button ref={openButton} type="button" aria-haspopup="dialog" className={controls.expand} aria-label={labels.expandLabel} onClick={() => setTheater(true)}>
          <Glyph name="expand" /><span>{labels.expand}</span>
        </button>
      )}
      <span className={controls.sr} aria-live="polite" aria-atomic="true">{pulseCount > 0 && <span key={pulseCount}>{labels.sent}</span>}</span>
    </div>
  )
}

export function Hero() {
  const { lang } = useI18n()
  const t = copy[lang]
  const { ready, playing, theater, setTheater, activate } = useCinema()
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
        <div className={`container ${styles.composition}`}>
          <header className={styles.headline} data-signal-ignore>
            <p className={styles.kicker}>{t.eyebrow}</p>
            <h1 id="hero-title" className={styles.title}>{t.title} <em>{t.emphasis}</em></h1>
          </header>
          <div className={styles.field} data-signal-field>
            <div data-orbit-viewport className={styles.viewport}><div data-asteroid-grips aria-hidden="true" /></div>
            <div className={styles.instruments} style={{ visibility: ready ? undefined : 'hidden' }}>
              <p className={`${controls.hint} ${styles.stableHint}`}>
                <span aria-hidden={!playing} style={{ visibility: playing ? undefined : 'hidden' }}>{t.hint}</span>
                <span aria-hidden={playing} style={{ visibility: playing ? 'hidden' : undefined }}>{t.pausedHint}</span>
              </p>
              <SignalControls labels={t} openButton={openButton} />
            </div>
          </div>
          <div className={styles.detail} data-signal-ignore>
            <p className={styles.lead}>{t.lead}</p>
            <div className={styles.ctas}>
              <a href="#contact" className={styles.contact}><span>{t.contact}</span><Glyph name="arrow" /></a>
              <a href="#work" className={styles.demo}><Glyph name="experience" />{t.demo}</a>
            </div>
          </div>
        </div>
      </div>
      <dialog
        ref={dialog}
        className={controls.theater}
        data-signal-field
        aria-labelledby="signal-title"
        aria-describedby="signal-instructions"
        onCancel={(event) => { event.preventDefault(); setTheater(false) }}
      >
        <div data-asteroid-grips aria-hidden="true" />
        <div className={controls.top}>
          <h2 id="signal-title">{t.field}</h2>
          <button className={controls.exit} type="button" aria-label={t.exitLabel} onClick={() => setTheater(false)}><Glyph name="close" />{t.exit}</button>
        </div>
        <div className={controls.theaterViewport} data-theater-viewport />
        <div className={controls.console}>
          <div className={controls.bodyActions}>
            <button type="button" onClick={() => activate('sun')}>{t.sunAction}</button>
            <button type="button" onClick={() => activate('earth')}>{t.earthAction}</button>
            <button type="button" onClick={() => activate('satellite')}>{t.satelliteAction}</button>
            <button type="button" onClick={() => activate('moon')}>{t.moonAction}</button>
            <button type="button" onClick={() => activate('shuttle')}>{t.shuttleAction}</button>
          </div>
          <p id="signal-instructions" className={controls.hint}>{playing ? t.hint : t.pausedHint}</p>
          {theater && <SignalControls labels={t} />}
        </div>
      </dialog>
    </section>
  )
}
