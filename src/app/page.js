import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.card}>
          <p className={styles.eyebrow}>Prime Properties</p>

          <div className={styles.actions}>
            <Link href="/login" className={styles.primaryButton}>
              Login
            </Link>
            <Link href="/signup" className={styles.secondaryButton}>
              Sign Up
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
