import { Logo } from './Logo'
import styles from './Navbar.module.css'

export function NavBrand() {
  return (
    <span className={styles.brandLockup} aria-hidden="true">
      <Logo variant="mark" className={styles.brandLogo} />
      <span>ENIORA<span className={styles.brandTech}>TECH</span></span>
    </span>
  )
}
