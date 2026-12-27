import type { Workspace } from "../../types/workspace";
import FormDialog from "../FormDialog/FormDialog";
import WorkspaceForm from "../WorkspaceForm/WorkspaceForm";

type WorkspaceDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCreated: (workspace: Workspace) => void;
};

export default function WorkspaceDialog({
  isOpen,
  onOpenChange,
  onCreated,
}: WorkspaceDialogProps) {
  return (
    <FormDialog
      title="New workspace"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      {(close) => <WorkspaceForm onSaved={onCreated} onCancel={close} />}
    </FormDialog>
  );
}
