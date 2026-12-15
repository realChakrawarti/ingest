import { Check, Loader2 } from "lucide-react";

import { Button } from "~/shared/ui/button";

type AddItemsButtonProps = {
  count: number;
  isLoading: boolean;
  onClick: () => void;
  singularNoun: string;
};

export default function AddItemsButton({
  count,
  isLoading,
  onClick,
  singularNoun,
}: AddItemsButtonProps) {
  const noun = count === 1 ? singularNoun : `${singularNoun}s`;

  return (
    <Button
      onClick={onClick}
      disabled={count === 0 || isLoading}
      className="flex-1"
    >
      <div className="flex items-center gap-2">
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            <p>
              Adding {count} {noun}...
            </p>
          </>
        ) : (
          <>
            <Check className="mr-2 h-4 w-4" />
            <p>
              Add {count} {noun}
            </p>
          </>
        )}
      </div>
    </Button>
  );
}