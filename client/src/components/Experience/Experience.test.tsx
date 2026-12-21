import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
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
    render(
      <MemoryRouter>
        <Experience
          jobs={[
            {
              ...jobs[0],
              highlights: [
                { text: "Shipped a feature.", projectId: 4 },
                { text: "Led reviews." },
              ],
            },
          ]}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Experience" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Frontend Engineer · Example Co",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Led reviews.")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Case study: Shipped a feature." }),
    ).toHaveAttribute("href", "/projects/4");
    expect(screen.queryByRole("list", { name: "Strengths" })).toBeNull();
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
