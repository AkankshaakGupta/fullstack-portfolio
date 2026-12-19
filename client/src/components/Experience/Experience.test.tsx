import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Experience } from "./Experience";

const strengths = [{ id: "a", title: "Ownership", description: "End to end." }];
const jobs = [
  {
    id: "j1",
    dates: "2023 – Present",
    role: "Frontend Engineer",
    company: "Example Co",
    impact: "Built things.",
  },
];

describe("Experience", () => {
  it("shows strengths under 'What I bring' when no jobs are listed", () => {
    render(<Experience jobs={[]} strengths={strengths} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "What I bring" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Strengths" })).toBeInTheDocument();
  });

  it("shows the job timeline once jobs are added", () => {
    render(<Experience jobs={jobs} strengths={strengths} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Experience" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Frontend Engineer · Example Co",
      }),
    ).toBeInTheDocument();
  });

  it("lists recognition under the job timeline when provided", () => {
    render(
      <Experience
        jobs={jobs}
        strengths={strengths}
        recognition={["Rated Outstanding Contributor."]}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Recognition" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Rated Outstanding Contributor.")).toBeVisible();
  });

  it("renders nothing when there is no content", () => {
    const { container } = render(<Experience jobs={[]} strengths={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
