import type { ReactNode } from "react";
import { ListTree, LogOut } from "lucide-react";
import { Button } from "react-aria-components";
import { useSession } from "../../hooks/useSession";
import { supabase } from "../../supabase";
import styles from "./Header.module.scss";

type HeaderProps = {
  children?: ReactNode;
};

export default function Header({ children }: HeaderProps) {
  const auth = useSession();
  const fullName: string | null =
    auth.status === "signedIn"
      ? (auth.session.user.user_metadata.full_name ?? null)
      : null;

  return (
    <header className={styles.header}>
      <div className={styles.start}>
        <div className={styles.brand}>
          <span className={styles.logoMark}>
            <ListTree size={18} strokeWidth={2.25} />
          </span>
          <span className={styles.logoText}>TaskNodes</span>
        </div>
        {children}
      </div>

      <div className={styles.user}>
        {fullName && <span className={styles.fullName}>{fullName}</span>}
        <Button
          className={styles.signOutBtn}
          aria-label="Sign out"
          onPress={() => supabase.auth.signOut()}
        >
          <LogOut size={16} aria-hidden />
          <span className={styles.signOutLabel}>Sign out</span>
        </Button>
      </div>
    </header>
  );
}
