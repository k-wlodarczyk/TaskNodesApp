import type { Workspace } from "../../types/workspace";
import WorkspaceForm from "../WorkspaceForm/WorkspaceForm";
import styles from "../../styles/messagePage.module.scss";

type FirstWorkspacePageProps = {
  onCreated: (workspace: Workspace) => void;
};

export default function FirstWorkspacePage({
  onCreated,
}: FirstWorkspacePageProps) {
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create your first workspace</h1>
        <p className={styles.text}>
          A workspace keeps your nodes and tasks together, for example "Home" or
          "Work".
        </p>
        <WorkspaceForm onSaved={onCreated} />
      </div>
    </main>
  );
}
