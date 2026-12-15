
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

import { StatusMessage } from "./StatusMessage";

describe("StatusMessage", () => {
  it("renders loading feedback", () => {
    render(
      <StatusMessage
        status="loading"
        message="Loading projects..."
      />
    );
    expect(screen.getByRole("status"))
      .toHaveTextContent("Loading projects...");
    expect(screen.getByRole("status"))
      .toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status"))
      .toHaveAttribute("aria-atomic", "true");
  });

  it("renders an empty state", () => {
    render(
      <StatusMessage
        status="empty"
        message="No projects found"
      />
    );

    expect(
      screen.getByText("No projects found")
    ).toBeInTheDocument();
  });

  it("renders error feedback", () => {
    render(
      <StatusMessage
        status="error"
        message="Unable to load projects"
      />
    );
    expect(screen.getByRole("alert"))
      .toHaveTextContent("Unable to load projects");
    expect(screen.getByRole("alert"))
      .toHaveAttribute("aria-live", "assertive");
    expect(screen.getByRole("alert"))
      .toHaveAttribute("aria-atomic", "true");
  });

  it("renders an optional description", () => {
    render(
      <StatusMessage
        status="empty"
        message="No projects found"
        description="Try changing your filters."
      />
    );

    expect(
      screen.getByText(
        "Try changing your filters."
      )
    ).toBeInTheDocument();
  });

  it("does not render a retry button without a handler", () => {
    render(
      <StatusMessage
        status="error"
        message="Unable to load projects"
      />
    );

    expect(
      screen.queryByRole("button")
    ).not.toBeInTheDocument();
  });

  it("invokes the retry handler when clicked", async () => {
    const user = userEvent.setup();

    const handleRetry = vi.fn();

    render(
      <StatusMessage
        status="error"
        message="Unable to load projects"
        onRetry={handleRetry}
      />
    );

    const button = screen.getByRole("button");

    expect(button).toBeEnabled();

    expect(handleRetry)
      .not.toHaveBeenCalled();

    await user.click(button);

    expect(handleRetry)
      .toHaveBeenCalledTimes(1);
  });
});
