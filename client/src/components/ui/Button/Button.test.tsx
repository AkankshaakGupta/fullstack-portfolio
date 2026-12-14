
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { Button } from "./Button";

import styles from "./Button.module.css";

describe("Button", () => {
  it("renders with the correct default properties", () => {
    render(<Button>Submit</Button>);

    const button = screen.getByRole("button", {
      name: "Submit",
    });

    expect(button).toBeInTheDocument();

    expect(button).toHaveAttribute(
      "type",
      "button"
    );

    expect(button).toHaveClass(
      styles.primary,
      styles.medium
    );
  });

  it.each([
    {
      variant: "primary",
      size: "small",
    },
    {
      variant: "secondary",
      size: "medium",
    },
    {
      variant: "ghost",
      size: "large",
    },
  ] as const)(
    "applies the $variant variant and $size size",
    ({ variant, size }) => {
      render(
        <Button variant={variant} size={size}>
          Action
        </Button>
      );

      const button = screen.getByRole("button", {
        name: "Action",
      });

      expect(button).toHaveClass(
        styles[variant],
        styles[size]
      );
    }
  );

  it("forwards native attributes and custom classes", () => {
    render(
      <Button
        type="submit"
        className="custom-button"
        aria-label="Submit enquiry"
      >
        Submit
      </Button>
    );

    const button = screen.getByRole("button", {
      name: "Submit enquiry",
    });

    expect(button).toHaveAttribute(
      "type",
      "submit"
    );

    expect(button).toHaveClass(
      "custom-button"
    );
  });

  it("invokes the click handler when clicked", async () => {
    const user = userEvent.setup();

    const handleClick = vi.fn();

    render(
      <Button onClick={handleClick}>
        Click Me
      </Button>
    );

    await user.click(
      screen.getByRole("button", {
        name: "Click Me",
      })
    );

    expect(handleClick)
      .toHaveBeenCalledTimes(1);
  });

  it("prevents clicks when disabled", async () => {
    const user = userEvent.setup();

    const handleClick = vi.fn();

    render(
      <Button
        disabled
        onClick={handleClick}
      >
        Submit
      </Button>
    );

    const button = screen.getByRole("button", {
      name: "Submit",
    });

    expect(button).toBeDisabled();

    await user.click(button);

    expect(handleClick)
      .not.toHaveBeenCalled();
  });

  it("supports Enter and Space keyboard activation", async () => {
  const user = userEvent.setup();
  const handleClick = vi.fn();

  render(
    <Button onClick={handleClick}>
      Continue
    </Button>
  );

  const button = screen.getByRole("button", {
    name: "Continue",
  });

  await user.tab();

  expect(button).toHaveFocus();

  await user.keyboard("{Enter}");

  expect(handleClick)
    .toHaveBeenCalledTimes(1);

  await user.keyboard(" ");

  expect(handleClick)
    .toHaveBeenCalledTimes(2);
});

it("skips disabled buttons during keyboard navigation", async () => {
  const user = userEvent.setup();

  render(
    <>
      <Button disabled>
        Unavailable
      </Button>

      <Button>
        Continue
      </Button>
    </>
  );

  await user.tab();

  expect(
    screen.getByRole("button", {
      name: "Continue",
    })
  ).toHaveFocus();

  expect(
    screen.getByRole("button", {
      name: "Unavailable",
    })
  ).not.toHaveFocus();
});
});



describe("Button — form integration", () => {
  it("does not submit a form by default", async () => {
    const user = userEvent.setup();

    const handleSubmit = vi.fn(
      (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
      },
    );

    render(
      <form onSubmit={handleSubmit}>
        <Button>
          Secondary Action
        </Button>
      </form>,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Secondary Action",
      }),
    );

    expect(handleSubmit)
      .not.toHaveBeenCalled();
  });

  it("submits the form when type is submit", async () => {
    const user = userEvent.setup();

    const handleSubmit = vi.fn(
      (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
      },
    );

    render(
      <form onSubmit={handleSubmit}>
        <Button type="submit">
          Submit
        </Button>
      </form>,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Submit",
      }),
    );

    expect(handleSubmit)
      .toHaveBeenCalledTimes(1);
  });

  it("supports native form reset behavior", async () => {
    const user = userEvent.setup();

    render(
      <form>
        <label htmlFor="name">
          Name
        </label>

        <input
          id="name"
          defaultValue="Alex"
        />

        <Button type="reset">
          Reset
        </Button>
      </form>,
    );

    const input =
      screen.getByRole("textbox", {
        name: "Name",
      });

    await user.clear(input);

    await user.type(input, "Updated");

    expect(input)
      .toHaveValue("Updated");

    await user.click(
      screen.getByRole("button", {
        name: "Reset",
      }),
    );

    expect(input)
      .toHaveValue("Alex");
  });

  it("prevents submission when disabled", async () => {
    const user = userEvent.setup();

    const handleSubmit = vi.fn(
      (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
      },
    );

    render(
      <form onSubmit={handleSubmit}>
        <Button
          type="submit"
          disabled
        >
          Submit
        </Button>
      </form>,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Submit",
      }),
    );

    expect(handleSubmit)
      .not.toHaveBeenCalled();
  });
});

describe("Button — dynamic properties", () => {
  it("supports changing the disabled state", async () => {
    const user = userEvent.setup();

    const handleClick = vi.fn();

    const { rerender } = render(
      <Button
        disabled
        onClick={handleClick}
      >
        Continue
      </Button>,
    );

    const button =
      screen.getByRole("button", {
        name: "Continue",
      });

    await user.click(button);

    expect(handleClick)
      .not.toHaveBeenCalled();

    rerender(
      <Button onClick={handleClick}>
        Continue
      </Button>,
    );

    expect(button)
      .toBeEnabled();

    await user.click(button);

    expect(handleClick)
      .toHaveBeenCalledTimes(1);
  });

  it("updates its accessible name when children change", () => {
    const { rerender } = render(
      <Button>
        Submit
      </Button>,
    );

    rerender(
      <Button disabled>
        Submitting...
      </Button>,
    );

    expect(
      screen.getByRole("button", {
        name: "Submitting...",
      }),
    ).toBeDisabled();

    expect(
      screen.queryByRole("button", {
        name: "Submit",
      }),
    ).not.toBeInTheDocument();
  });
});
