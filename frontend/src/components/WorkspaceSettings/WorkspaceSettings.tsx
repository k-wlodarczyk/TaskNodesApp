import { Link } from "react-aria-components";
import { ArrowLeft } from "lucide-react";
import type { Workspace } from "../../types/workspace";
import WorkspaceForm from "../WorkspaceForm/WorkspaceForm";
import styles from "./WorkspaceSettings.module.scss";

type WorkspaceSettingsProps = {
  workspace: Workspace;
  backHref: string;
  onUpdated: (workspace: Workspace) => void;
};

export default function WorkspaceSettings({
  workspace,
  backHref,
  onUpdated,
}: WorkspaceSettingsProps) {
  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <Link href={backHref} className={styles.backLink}>
          <ArrowLeft size={16} aria-hidden />
          Back
        </Link>
        <h1 className={styles.title}>Workspace settings</h1>
      </div>

      <section className={styles.section} aria-labelledby="settings-general">
        <h2 id="settings-general" className={styles.sectionTitle}>
          General
        </h2>
        <WorkspaceForm workspace={workspace} onSaved={onUpdated} />
      </section>
    </main>
  );
}
