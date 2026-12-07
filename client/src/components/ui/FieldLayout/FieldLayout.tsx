
import type {
  ComponentPropsWithoutRef,
  ReactNode,
} from "react";

type FieldLayoutProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> & {
  label: ReactNode;
  children: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
};

export function FieldLayout({
  label,
  children,
  hint,
  error,
  ...containerProps
}: FieldLayoutProps) {
  return (
    <div {...containerProps}>
      {label}
      {children}
      {hint}
      {error}
    </div>
  );
}
