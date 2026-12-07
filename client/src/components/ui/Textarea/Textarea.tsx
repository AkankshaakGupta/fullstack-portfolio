
import { useId } from "react";

import type {
  ComponentPropsWithoutRef,
} from "react";


import styles from "./Textarea.module.css";

type TextareaProps =
  ComponentPropsWithoutRef<"textarea"> & {
    label: string;
    hint?: string;
    error?: string;
    containerClassName?: string;
  };

export function Textarea({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  rows = 4,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...rest
}: TextareaProps) {
  const generatedId = useId();

  const textareaId = id ?? generatedId;

  const hintId = `${textareaId}-hint`;
  const errorId = `${textareaId}-error`;

  const descriptionIds = [
    describedBy,
    hint ? hintId : undefined,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  const textareaClassName = [
    styles.textarea,
    error ? styles.invalid : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const fieldClassName = [
    styles.field,
    containerClassName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={fieldClassName}>
      <label
        htmlFor={textareaId}
        className={styles.label}
      >
        {label}

        {rest.required && (
          <span
            className={styles.required}
            aria-hidden="true"
          >
            {" *"}
          </span>
        )}
      </label>

      <textarea
        {...rest}
        id={textareaId}
        rows={rows}
        className={textareaClassName}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={
          descriptionIds || undefined
        }
      />

      {hint && (
        <p
          id={hintId}
          className={styles.hint}
        >
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          className={styles.error}
        >
          {error}
        </p>
      )}
    </div>
  );
}
