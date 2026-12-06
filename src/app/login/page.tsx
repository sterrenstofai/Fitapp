import { Suspense } from "react";
import styles from "./login.module.css";

async function LoginError({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  if (!process.env.APP_PASSWORD) {
    return <p className={styles.error}>Stel eerst APP_PASSWORD in bij je Vercel-omgevingsvariabelen.</p>;
  }
  return params.fout ? <p className={styles.error}>Dat wachtwoord klopt niet.</p> : null;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className={styles.page}>
      <form className={styles.card} method="post" action="/api/login">
        <h1 className={styles.title}>Thijs Fit</h1>
        <label className={styles.label} htmlFor="password">
          Wachtwoord
        </label>
        <input className={styles.input} id="password" name="password" type="password" autoComplete="current-password" required />
        <Suspense fallback={null}>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <button className={styles.button} type="submit">
          Inloggen
        </button>
      </form>
    </main>
  );
}
