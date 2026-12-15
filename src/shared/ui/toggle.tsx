"use client";

import * as React from "react";

import { type VariantProps } from "class-variance-authority";
import { toggleVariants } from "~/shared/ui/toggle-variants";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";

import { cn } from "../utils/tailwind-merge";


const Toggle = ({
  ref,
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive> &
  VariantProps<typeof toggleVariants>) => (
  <TogglePrimitive
    ref={ref}
    className={cn(toggleVariants({ className, size, variant }))}
    {...props}
  />
);

Toggle.displayName = "Toggle";

export { Toggle };