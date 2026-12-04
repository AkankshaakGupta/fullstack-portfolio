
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

import {
  Button,
} from "../components/ui/Button/Button";

describe("Frontend testing environment", () => {
  it("executes a basic assertion", () => {
    // Arrange

    const first = 2;
    const second = 3;

    // Act

    const result = first + second;

    // Assert

    expect(result).toBe(5);
  });

  it("renders the reusable Button component", () => {
    // Arrange and Act

    render(
      <Button>
        Test Button
      </Button>
    );

    // Assert

    expect(
      screen.getByRole("button", {
        name: "Test Button",
      })
    ).toBeInTheDocument();
  });

  it("calls the click handler when clicked", async () => {
    // Arrange

    const user = userEvent.setup();

    const handleClick = vi.fn();

    render(
      <Button onClick={handleClick}>
        Click Me
      </Button>
    );

    // Act

    await user.click(
      screen.getByRole("button", {
        name: "Click Me",
      })
    );

    // Assert

    expect(handleClick)
      .toHaveBeenCalledTimes(1);
  });
});
