"use client";

import type * as React from "react";

import { Toast as ToastPrimitive } from "@base-ui/react/toast";

const toastManager = ToastPrimitive.createToastManager();

type ToastOptions = {
  action?: {
    label: React.ReactNode;
    onClick: React.MouseEventHandler<HTMLButtonElement>;
  };
  description?: React.ReactNode;
  duration?: number;
  id?: string;
  type?: string;
};

function toast(title: React.ReactNode, options: ToastOptions = {}) {
  return toastManager.add({
    id: options.id,
    title,
    description: options.description,
    timeout: options.duration ?? 10_000,
    type: options.type,
    actionProps: options.action
      ? {
          children: options.action.label,
          onClick: options.action.onClick,
        }
      : undefined,
  });
}


const createToastManager = ToastPrimitive.createToastManager;
const useToastManager = ToastPrimitive.useToastManager;

export type { ToastOptions };
export { createToastManager, toast, toastManager, useToastManager };
