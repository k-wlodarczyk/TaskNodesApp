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
import { ApiError, createWorkspace, renameWorkspace } from "../../api";
import type { Workspace } from "../../types/workspace";
import formStyles from "../../styles/form.module.scss";

type WorkspaceFormProps = {
  workspace?: Workspace;
  onSaved: (workspace: Workspace) => void;
  onCancel?: () => void;
};

export default function WorkspaceForm({
  workspace,
  onSaved,
  onCancel,
}: WorkspaceFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isEdit = workspace !== undefined;

  const handleSubmit: FormProps["onSubmit"] = async (event) => {
    event.preventDefault();
    setFormError(null);
    setIsSaved(false);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name"));

    setIsSubmitting(true);

    try {
      const saved = workspace
        ? await renameWorkspace(workspace._id, name)
        : await createWorkspace(name);
      setIsSaved(true);
      onSaved(saved);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        setFieldErrors({
          name: "You already have a workspace with this name.",
        });
      } else {
        console.error("Failed to save workspace:", err);
        setFormError(
          isEdit
            ? "Could not save changes. Please try again."
            : "Could not create workspace. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitLabel = isEdit
    ? isSubmitting
      ? "Saving..."
      : "Save changes"
    : isSubmitting
      ? "Creating..."
      : "Create workspace";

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
        defaultValue={workspace?.name}
        onChange={() => {
          setIsSaved(false);
          setFieldErrors({});
        }}
        autoFocus={!isEdit}
        className={formStyles.field}
      >
        <Label className={formStyles.label}>Name (required)</Label>
        <Input
          className={formStyles.input}
          placeholder="Enter workspace name..."
        />
        <FieldError className={formStyles.fieldError} />
      </TextField>

      <div className={formStyles.actions}>
        {onCancel && (
          <Button
            className={formStyles.secondaryBtn}
            onPress={onCancel}
            isDisabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          className={formStyles.primaryBtn}
          isPending={isSubmitting}
        >
          {submitLabel}
        </Button>
      </div>

      {isEdit && isSaved && (
        <p role="status" className={formStyles.formSuccess}>
          Changes saved.
        </p>
      )}

      {formError && (
        <p role="alert" className={formStyles.formError}>
          {formError}
        </p>
      )}
    </Form>
  );
}
