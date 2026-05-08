import { LoginForm } from '../components/LoginForm.js'
import styles from './LoginPage.module.css'

export function LoginPage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <LoginForm />
      </div>
    </div>
  )
}
