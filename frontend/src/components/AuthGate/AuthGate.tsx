import type { ReactNode } from "react";
import { useSession } from "../../hooks/useSession";
import LoginPage from "../LoginPage/LoginPage";

type AuthGateProps = {
  children: ReactNode;
};

export default function AuthGate({ children }: AuthGateProps) {
  const auth = useSession();

  if (auth.status === "loading") return null;
  if (auth.status === "signedOut") return <LoginPage />;

  return children;
}
