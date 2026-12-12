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
import { ApiError, createNode } from "../../api";
import type { TaskNode } from "../../types/node";
import formStyles from "../../styles/form.module.scss";

type NodeFormProps = {
  parent: TaskNode | null;
  onCreated: (node: TaskNode) => void;
  onCancel: () => void;
};

export default function NodeForm({
  parent,
  onCreated,
  onCancel,
}: NodeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit: FormProps["onSubmit"] = async (event) => {
    event.preventDefault();
    setFormError(null);

    const formData = new FormData(event.currentTarget);

    setIsSubmitting(true);

    try {
      const node = await createNode({
        name: String(formData.get("name")),
        parentId: parent?._id ?? null,
      });
      onCreated(node);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        setFieldErrors({ name: "A node with this name already exists here." });
      } else {
        console.error("Failed to create node:", err);
        setFormError("Could not create node. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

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
        autoFocus
        className={formStyles.field}
      >
        <Label className={formStyles.label}>Name (required)</Label>
        <Input className={formStyles.input} placeholder="Enter node name..." />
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
          {isSubmitting ? "Creating..." : "Create node"}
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
