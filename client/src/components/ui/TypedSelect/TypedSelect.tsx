
export type SelectOption<T extends string> = {
  value: T;
  label: string;
};

export type TypedSelectProps<T extends string> = {
  id: string;
  options: readonly SelectOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
  disabled?: boolean;
};

export function TypedSelect<T extends string>({
  id,
  options,
  value,
  onValueChange,
  className,
  disabled = false,
}: TypedSelectProps<T>) {
  return (
    <select
      id={id}
      className={className}
      disabled={disabled}
      value={value}
      onChange={(event) => {
        const selectedValue =
          event.currentTarget.value;

        const selectedOption = options.find(
          (option) =>
            option.value === selectedValue
        );

        if (selectedOption !== undefined) {
          onValueChange(selectedOption.value);
        }
      }}
    >
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}
