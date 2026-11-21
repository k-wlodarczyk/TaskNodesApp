import { ListTree } from "lucide-react";
import styles from "./Header.module.scss";

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <span className={styles.logoMark}>
          <ListTree size={18} strokeWidth={2.25} />
        </span>
        <span className={styles.logoText}>TaskNodes</span>
      </div>
    </header>
  );
}
