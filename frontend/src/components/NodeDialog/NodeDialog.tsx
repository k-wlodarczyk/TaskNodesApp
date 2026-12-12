import FormDialog from "../FormDialog/FormDialog";
import NodeForm from "../NodeForm/NodeForm";
import type { TaskNode } from "../../types/node";

type NodeDialogProps = {
  parent: TaskNode | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCreated: (node: TaskNode) => void;
};

export default function NodeDialog({
  parent,
  isOpen,
  onOpenChange,
  onCreated,
}: NodeDialogProps) {
  return (
    <FormDialog
      title="Create node"
      subtitle={
        parent ? (
          <>
            Parent: <strong>{parent.name}</strong>
          </>
        ) : (
          "Root node"
        )
      }
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      {(close) => (
        <NodeForm parent={parent} onCreated={onCreated} onCancel={close} />
      )}
    </FormDialog>
  );
}
