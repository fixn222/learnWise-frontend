import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

type MoveButtonsProps = {
  name: string;
  index: number;
  count: number;
  disabled: boolean;
  onMove: (to: number) => void;
};

export const MoveButtons = ({ name, index, count, disabled, onMove }: MoveButtonsProps) => (
  <>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Move ${name} up`}
      disabled={disabled || index === 0}
      onClick={() => onMove(index - 1)}
    >
      <ArrowUp />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Move ${name} down`}
      disabled={disabled || index === count - 1}
      onClick={() => onMove(index + 1)}
    >
      <ArrowDown />
    </Button>
  </>
);
