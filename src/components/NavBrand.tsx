import { Logo } from './Logo'
import styles from './Navbar.module.css'

export function NavBrand() {
  return (
    <Logo
      variant="tech"
      width={56}
      height={54}
      overflow="hidden"
      className={styles.brandLogo}
      aria-hidden="true"
    />
  )
}
