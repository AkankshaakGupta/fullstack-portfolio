
import type {
  ComponentPropsWithoutRef,
} from 'react';

import styles from './Button.module.css';

type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost';

type ButtonSize =
  | 'small'
  | 'medium'
  | 'large';

type ButtonProps =
  ComponentPropsWithoutRef<'button'> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
  };

export function Button({
  children,
  variant = 'primary',
  size = 'medium',
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  const buttonClassName = [
    styles.button,
    styles[variant],
    styles[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...rest}
      type={type}
      className={buttonClassName}
    >
      {children}
    </button>
  );
}
