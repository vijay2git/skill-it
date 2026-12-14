"use client";

import { InputHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helpText?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, helpText, error, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const helpId = `${inputId}-help`;
    const errorId = `${inputId}-error`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="label-text">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn("input-field", error && "border-copper", className)}
          aria-describedby={error ? errorId : helpText ? helpId : undefined}
          aria-invalid={error ? "true" : "false"}
          {...props}
        />
        {error && (
          <p id={errorId} className="help-text" style={{ color: "var(--copper)" }} role="alert">
            {error}
          </p>
        )}
        {helpText && !error && (
          <p id={helpId} className="help-text">
            {helpText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";