import { useContext } from "react";
import { Button, DatePickerStateContext } from "react-aria-components";
import { X } from "lucide-react";

type ClearDateButtonProps = {
  className?: string;
};

export default function ClearDateButton({ className }: ClearDateButtonProps) {
  const state = useContext(DatePickerStateContext);

  if (!state?.value) return null;

  return (
    <Button
      slot={null}
      aria-label="Clear deadline"
      className={className}
      onPress={() => state.setValue(null)}
    >
      <X size={16} aria-hidden />
    </Button>
  );
}
