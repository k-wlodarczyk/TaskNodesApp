import { Link } from "react-aria-components";
import styles from "../../styles/messagePage.module.scss";

export default function WorkspaceNotFound() {
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Workspace not found</h1>
        <p className={styles.text}>
          It doesn't exist or you don't have access to it.
        </p>
        <Link href="/" className={styles.link}>
          Go to your workspace
        </Link>
      </div>
    </main>
  );
}
