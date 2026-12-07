
import { useId } from 'react';

import type {
  ComponentPropsWithoutRef,
} from 'react';


import styles from './Input.module.css';

type InputProps =
  ComponentPropsWithoutRef<'input'> & {
    label: string;
    hint?: string;
    error?: string;
    containerClassName?: string;
  };

export function Input({
  label,
  hint,
  error,
  id,
  className,
  containerClassName,
  type = 'text',
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  ...rest
}: InputProps) {
  const generatedId = useId();

  const inputId = id ?? generatedId;

  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  const descriptionIds = [
    describedBy,
    hint ? hintId : undefined,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  const inputClassName = [
    styles.input,
    error ? styles.invalid : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const fieldClassName = [
    styles.field,
    containerClassName,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={fieldClassName}>
      <label
        htmlFor={inputId}
        className={styles.label}
      >
        {label}
      </label>

      <input
        {...rest}
        id={inputId}
        type={type}
        className={inputClassName}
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
