"use client";

import { type ReactNode } from "react";
import { redirect } from "next/navigation";

import { useAuth } from "./context-provider";

export default function withAuth(WrappedComponent: React.ComponentType<any>) {
  return function WithAuth(props: any & { children?: ReactNode }) {
    const { user, loading } = useAuth();

    // Redirect during render (supported for Client Components) so an
    // unauthenticated visitor never sees the protected page flash first.
    if (!loading && !user) {
      redirect("/");
    }

    return <WrappedComponent {...props} />;
  };
}