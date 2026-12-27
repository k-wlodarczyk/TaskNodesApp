import { useState } from "react";
import {
  Button,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
  type FormProps,
} from "react-aria-components";
import { ApiError, createNode, renameNode } from "../../api";
import type { TaskNode } from "../../types/node";
import formStyles from "../../styles/form.module.scss";

export type NodeFormTarget =
  | { mode: "create"; workspaceId: string; parent: TaskNode | null }
  | { mode: "edit"; node: TaskNode };

type NodeFormProps = {
  target: NodeFormTarget;
  onSaved: (node: TaskNode) => void;
  onCancel: () => void;
};

export default function NodeForm({ target, onSaved, onCancel }: NodeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isCreate = target.mode === "create";

  const handleSubmit: FormProps["onSubmit"] = async (event) => {
    event.preventDefault();
    setFormError(null);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name"));

    setIsSubmitting(true);

    try {
      const saved =
        target.mode === "create"
          ? await createNode(target.workspaceId, {
              name,
              parentId: target.parent?._id ?? null,
            })
          : await renameNode(target.node._id, name);
      onSaved(saved);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        setFieldErrors({ name: "A node with this name already exists here." });
      } else {
        console.error(`Failed to ${target.mode} node:`, err);
        setFormError(
          isCreate
            ? "Could not create node. Please try again."
            : "Could not save changes. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitLabel = isCreate
    ? isSubmitting
      ? "Creating..."
      : "Create node"
    : isSubmitting
      ? "Saving..."
      : "Save changes";

  return (
    <Form
      className={formStyles.form}
      onSubmit={handleSubmit}
      validationErrors={fieldErrors}
    >
      <TextField
        name="name"
        isRequired
        maxLength={100}
        validate={(value) => (value.trim() ? null : "Name is required")}
        defaultValue={target.mode === "edit" ? target.node.name : undefined}
        autoFocus
        className={formStyles.field}
      >
        <Label className={formStyles.label}>Name (required)</Label>
        <Input
          className={formStyles.input}
          placeholder="Enter node name..."
          onFocus={(event) => event.currentTarget.select()}
        />
        <FieldError className={formStyles.fieldError} />
      </TextField>

      <div className={formStyles.actions}>
        <Button
          className={formStyles.secondaryBtn}
          onPress={onCancel}
          isDisabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className={formStyles.primaryBtn}
          isPending={isSubmitting}
        >
          {submitLabel}
        </Button>
      </div>

      {formError && (
        <p role="alert" className={formStyles.formError}>
          {formError}
        </p>
      )}
    </Form>
  );
}
