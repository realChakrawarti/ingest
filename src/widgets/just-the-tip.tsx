"use client";

import type { ReactElement } from "react";

import { useIsMobile } from "~/shared/hooks/use-mobile";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/shared/ui/tooltip";

type JustTipProps = { children: ReactElement; label: string };
export default function JustTip({ children, label }: JustTipProps) {
  const isMobile = useIsMobile();

  if (isMobile)
    return (
      <abbr className="no-underline" title={label}>
        {children}
      </abbr>
    );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={children} />
        <TooltipContent>
          <p>{label}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}