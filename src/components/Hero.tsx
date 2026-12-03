import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { mountStellar, type StellarMode } from './stellar'
import optics from './OrbitalOptics.module.css'
import styles from './Hero.module.css'

const copy = {
  bg: {
    eyebrow: 'Студио за софтуерна разработка', title: 'Софтуер', emphasis: 'по поръчка.',
    lead: 'Разработваме уеб платформи, онлайн магазини и вътрешни системи. Свързваме ги със софтуера, с който екипът ви вече работи.',
    contact: 'Обсъдете проект', demo: 'Вижте примера', stack: 'Технологии',
    view: 'Изглед на космическата сцена', modes: ['Орбити', 'Затъмнение', 'Мъглявина'],
    pulse: 'Светлинен импулс', play: 'Пусни движението', pause: 'Спри движението',
  },
  en: {
    eyebrow: 'Software engineering studio', title: 'Custom', emphasis: 'software.',
    lead: 'We build web platforms, online stores and internal tools, and connect them to the software your team already uses.',
    contact: 'Discuss a project', demo: 'Explore the demo', stack: 'Technologies',
    view: 'Cosmic scene view', modes: ['Orbits', 'Eclipse', 'Nebula'],
    pulse: 'Light pulse', play: 'Play motion', pause: 'Pause motion',
  },
}

const modes: StellarMode[] = ['orbit', 'eclipse', 'nebula']
const technologies = ['.NET', 'React', 'PostgreSQL', 'Docker']

export function Hero() {
  const { lang } = useI18n()
  const t = copy[lang]
  const [wave, setWave] = useState(0)
  const [mode, setMode] = useState<StellarMode>('orbit')
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof mountStellar>>(null)
  const [running, setRunning] = useState<boolean | null>(null)

  useEffect(() => {
    if (!canvas.current) return
    scene.current = mountStellar(canvas.current, setRunning)
    if (!scene.current) setRunning(null)
    return () => {
      scene.current?.destroy()
      scene.current = null
    }
  }, [])

  function sendPulse() {
    if (!running) return
    scene.current?.pulse()
    setWave(value => value + 1)
  }

  function selectMode(next: StellarMode) {
    if (next === mode) return
    scene.current?.setMode(next)
    setMode(next)
  }

  return (
    <section id="top" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.stage} data-stellar-stage data-mode={mode} data-rendered={running !== null}>
        <div className={styles.art} aria-hidden="true" onPointerDown={() => { if (running) setWave(value => value + 1) }}>
          <div className={optics.fallback} />
          <canvas className={styles.canvas} ref={canvas} data-stellar />
          <div className={optics.instrument}>
            <div className={optics.aperture}><i /><b /></div>
            <div className={optics.ecliptic}><i /></div>
            <div className={optics.meridian}><i /></div>
            <div className={optics.reticle} />
            {wave > 0 && running && <div key={wave} className={optics.wave}><i /><b /></div>}
          </div>
        </div>
        <div className={`container ${styles.foreground}`}>
          <div className={styles.copy}>
            <p className={styles.kicker}><span />{t.eyebrow}</p>
            <h1 id="hero-title" className={styles.title}>{t.title} <em>{t.emphasis}</em></h1>
            <p className={styles.lead}>{t.lead}</p>
            <div className={styles.ctas}>
              <a href="#contact" className="btn btn-primary">{t.contact}</a>
              <a href="#work" className={styles.demo}><span className={styles.playDisc} aria-hidden="true">▷</span>{t.demo}</a>
            </div>
          </div>
        </div>
        {running !== null && (
          <div className={styles.controls}>
            <div className={styles.modes} role="group" aria-label={t.view}>
              {modes.map((value, index) => (
                <button key={value} type="button" aria-pressed={mode === value} onClick={() => selectMode(value)}>
                  <i aria-hidden="true" />{t.modes[index]}
                </button>
              ))}
            </div>
            <div className={styles.transport}>
              <button className={styles.pulse} aria-label={t.pulse} title={t.pulse} type="button" disabled={!running} onClick={sendPulse}>
                <span className={styles.spark} aria-hidden="true">✧</span>
              </button>
              <button type="button" className={styles.motion} onClick={() => scene.current?.toggle()} aria-label={running ? t.pause : t.play} title={running ? t.pause : t.play}>
                <span aria-hidden="true" className={running ? styles.pauseIcon : styles.playIcon} />
              </button>
            </div>
          </div>
        )}
      </div>
      <div className={styles.stack}>
        <div className={`container ${styles.stackInner}`}>
          <a href="#technologies" className={styles.stackTitle}>{t.stack}</a>
          <ul className={styles.stackList}>
            {technologies.map((name) => <li key={name}><a href="#technologies">{name}</a></li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}
