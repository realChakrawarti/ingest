import type { PropsWithChildren } from "react";

export default function VisuallyHidden(props: PropsWithChildren) {
  return <span className="sr-only">{props.children}</span>;
}