import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import { useState } from "react";

import {
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { TypedSelect } from "./TypedSelect";

const options = [
  { value: "React", label: "React" },
  { value: "Angular", label: "Angular" },
] as const;

describe("TypedSelect", () => {
  it("renders the supplied options and controlled value", () => {
    render(
      <TypedSelect
        id="technology"
        options={options}
        value="React"
        onValueChange={vi.fn()}
        className="custom-select"
      />,
    );

    const select = screen.getByRole("combobox");

    expect(select).toHaveAttribute("id", "technology");
    expect(select).toHaveValue("React");
    expect(select).toHaveClass("custom-select");
    expect(
      screen.getByRole("option", { name: "Angular" }),
    ).toBeInTheDocument();
  });

  it("reports the typed option value when selection changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    function ControlledSelect() {
      const [value, setValue] = useState<"React" | "Angular">("React");

      return (
        <TypedSelect
          id="technology"
          options={options}
          value={value}
          onValueChange={(nextValue) => {
            setValue(nextValue);
            onValueChange(nextValue);
          }}
        />
      );
    }

    render(<ControlledSelect />);

    await user.selectOptions(
      screen.getByRole("combobox"),
      "Angular",
    );

    expect(screen.getByRole("combobox")).toHaveValue("Angular");
    expect(onValueChange).toHaveBeenCalledWith("Angular");
  });

  it("forwards disabled state and prevents selection", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <TypedSelect
        id="technology"
        options={options}
        value="React"
        onValueChange={onValueChange}
        disabled
      />,
    );

    const select = screen.getByRole("combobox");

    expect(select).toBeDisabled();
    await user.selectOptions(select, "Angular");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("ignores a selected value that is not one of its options", () => {
    const onValueChange = vi.fn();

    render(
      <TypedSelect
        id="technology"
        options={options}
        value="React"
        onValueChange={onValueChange}
      />,
    );

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Unexpected" },
    });

    expect(onValueChange).not.toHaveBeenCalled();
  });
});
