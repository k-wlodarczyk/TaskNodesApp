import { useState } from "react";
import { Button } from "react-aria-components";
import { ListTree, LogIn } from "lucide-react";
import { supabase } from "../../supabase";
import styles from "./LoginPage.module.scss";

export default function LoginPage() {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setIsRedirecting(true);
    setError(null);

   const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
        queryParams: { prompt: "select_account" },
      },
    });

    if (error) {
      console.error("Failed to start Google sign-in:", error);
      setError("Could not start signing in. Please try again.");
      setIsRedirecting(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <span className={styles.logoMark}>
          <ListTree size={24} strokeWidth={2.25} aria-hidden />
        </span>
        <h1 className={styles.title}>TaskNodes</h1>
        <p className={styles.subtitle}>Sign in to see your nodes and tasks.</p>

        <Button
          className={styles.signInBtn}
          onPress={handleSignIn}
          isPending={isRedirecting}
        >
          <LogIn size={16} aria-hidden />
          {isRedirecting ? "Redirecting..." : "Sign in with Google"}
        </Button>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
