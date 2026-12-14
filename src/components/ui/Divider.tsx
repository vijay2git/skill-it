"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  variant?: "default" | "copper";
}

export const Divider = forwardRef<HTMLHRElement, DividerProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <hr
      ref={ref}
      className={cn(variant === "copper" ? "divider-copper" : "divider", className)}
      {...props}
    />
  )
);

Divider.displayName = "Divider";