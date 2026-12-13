import FormDialog from "../FormDialog/FormDialog";
import NodeForm, { type NodeFormTarget } from "../NodeForm/NodeForm";
import type { TaskNode } from "../../types/node";

type NodeDialogProps = {
  target: NodeFormTarget | null;
  onClose: () => void;
  onSaved: (node: TaskNode) => void;
};

function getSubtitle(target: NodeFormTarget | null) {
  if (target?.mode !== "create") return undefined;

  return target.parent ? (
    <>
      Parent: <strong>{target.parent.name}</strong>
    </>
  ) : (
    "Root node"
  );
}

export default function NodeDialog({
  target,
  onClose,
  onSaved,
}: NodeDialogProps) {
  return (
    <FormDialog
      title={target?.mode === "edit" ? "Edit node" : "Create node"}
      subtitle={getSubtitle(target)}
      isOpen={target !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      {(close) =>
        target && (
          <NodeForm target={target} onSaved={onSaved} onCancel={close} />
        )
      }
    </FormDialog>
  );
}
