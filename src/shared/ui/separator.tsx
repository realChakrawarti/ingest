"use client";

import * as React from "react";

import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";

import { cn } from "~/shared/utils/tailwind-merge";

const Separator = ({
  ref,
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive>) => (
  <SeparatorPrimitive
    ref={ref}
    orientation={orientation}
    className={cn(
      "shrink-0 bg-border",
      orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
      className
    )}
    {...props}
  />
);
Separator.displayName = SeparatorPrimitive.displayName;

export { Separator };