import { describe, it, expect, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { Routes, Route } from "react-router";

import { ProjectDetailsContent } from "./ProjectDetailsContent";
import { renderWithProviders } from "../test/renderWithProviders";
import { createReactProject } from "../test/fixtures/projects";
import { useProject } from "../hooks/useProject";
import { bundledProjects } from "../data/bundledProjects";

vi.mock("../hooks/useProject", () => ({ useProject: vi.fn() }));

// The global setup empties the bundle; the pager needs the real order.
vi.mock("../data/bundledProjects", async () => ({
  bundledProjects: (await import("@portfolio/contracts")).PORTFOLIO_PROJECTS,
}));

function renderProjectPage(project: ReturnType<typeof createReactProject>) {
  vi.mocked(useProject).mockReturnValue({
    state: { status: "success", project },
    retry: vi.fn(),
  } as unknown as ReturnType<typeof useProject>);

  return renderWithProviders(
    <Routes>
      <Route path="/projects/:id" element={<ProjectDetailsContent />} />
    </Routes>,
    { route: `/projects/${project.id}` },
  );
}

describe("ProjectDetailsContent — case study", () => {
  it("shows the problem and my role when provided", () => {
    renderProjectPage(
      createReactProject({
        problem: "Lists were slow to search.",
        role: "Built search and filters.",
      }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Problem" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Lists were slow to search.")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "My role" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Built search and filters.")).toBeVisible();
  });

  it("shows the context, AI usage, key decisions and next steps when provided", () => {
    renderProjectPage(
      createReactProject({
        context: "Verifone · Production",
        aiUsage: "Reviewed every AI-written change.",
        decisions: ["Paginated large lists."],
        nextSteps: ["Enforce ordering on the server."],
      }),
    );

    expect(screen.getByText("Verifone · Production")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "How I used AI" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Reviewed every AI-written change.")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "Key decisions" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Paginated large lists.")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "What I'd do next" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Enforce ordering on the server.")).toBeVisible();
  });

  it("shows the facts panel with the first three technologies", () => {
    renderProjectPage(
      createReactProject({
        context: "Acme · Live",
        technologies: ["React", "TypeScript", "Vite", "Vitest"],
        facts: { company: "Acme", role: "Sole developer", status: "Live" },
      }),
    );

    const facts = screen.getByText("Company").closest("dl") as HTMLElement;
    const value = (term: string) =>
      within(facts).getByText(term).nextElementSibling?.textContent;

    expect(screen.getByText("Case study")).toBeVisible();
    expect(screen.queryByText("Acme · Live")).not.toBeInTheDocument();
    expect(value("Company")).toBe("Acme");
    expect(value("Role")).toBe("Sole developer");
    expect(value("Status")).toBe("Live");
    expect(value("Stack")).toBe("React, TypeScript, Vite");
  });

  it("shows impact and testing when provided", () => {
    renderProjectPage(
      createReactProject({
        impact: ["Shipped to every merchant."],
        testing: ["Validation: negative amounts."],
      }),
    );

    const listIn = (heading: string) =>
      within(
        screen
          .getByRole("heading", { level: 2, name: heading })
          .closest("section") as HTMLElement,
      )
        .getAllByRole("listitem")
        .map((item) => item.textContent);

    expect(listIn("Impact")).toEqual(["Shipped to every merchant."]);
    expect(listIn("How I tested it")).toEqual([
      "Validation: negative amounts.",
    ]);
  });

  it("shows the diagram as a captioned image that opens full size", () => {
    renderProjectPage(
      createReactProject({
        diagram: {
          src: "/images/flow.svg",
          alt: "Authorize, then capture.",
          caption: "Illustrative amounts.",
        },
      }),
    );

    const section = screen
      .getByRole("heading", { level: 2, name: "How it works" })
      .closest("section") as HTMLElement;
    const image = within(section).getByRole("img", {
      name: "Authorize, then capture.",
    });

    expect(image).toHaveAttribute("src", "/images/flow.svg");
    expect(image.closest("a")).toHaveAttribute("href", "/images/flow.svg");
    expect(within(section).getByText("Illustrative amounts.")).toBeVisible();
  });

  it("omits key decisions and next steps when absent", () => {
    renderProjectPage(createReactProject());

    expect(screen.getByText("Featured project")).toBeVisible();
    expect(
      screen.queryByRole("heading", { name: "Key decisions" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "What I'd do next" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "How it works" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Impact" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "How I tested it" }),
    ).not.toBeInTheDocument();
  });

  it("ends with a contact strip and links to the previous and next projects", () => {
    const ordered = [...bundledProjects].sort((a, b) => a.id - b.id);
    const [first, second, third] = ordered;

    renderProjectPage(createReactProject({ id: second.id }));

    const pager = screen.getByRole("navigation", { name: "More projects" });

    expect(
      within(pager).getByRole("link", {
        name: `Previous project: ${first.title}`,
      }),
    ).toHaveAttribute("href", `/projects/${first.id}`);
    expect(
      within(pager).getByRole("link", { name: `Next project: ${third.title}` }),
    ).toHaveAttribute("href", `/projects/${third.id}`);

    const contact = screen.getByRole("complementary", {
      name: "Hiring a frontend engineer?",
    });

    expect(
      within(contact).getByRole("link", { name: "Email me" }),
    ).toHaveAttribute("href", "mailto:akankshaak.gupta@gmail.com");
    expect(
      within(contact).getByRole("link", { name: /Download résumé/ }),
    ).toHaveAttribute("href", "/Akanksha_Gupta_Resume.pdf");
  });

  it("has no previous link on the first project", () => {
    const first = [...bundledProjects].sort((a, b) => a.id - b.id)[0];

    renderProjectPage(createReactProject({ id: first.id }));

    expect(
      screen.queryByRole("link", { name: /^Previous project/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /^Next project/ }),
    ).toBeInTheDocument();
  });

  it("shows the project metrics as term and value pairs", () => {
    renderProjectPage(
      createReactProject({
        metrics: [{ value: "40%", label: "faster page loads" }],
      }),
    );

    expect(screen.getByText("40%").tagName).toBe("DD");
    expect(screen.getByText("faster page loads").tagName).toBe("DT");
  });

  it("omits the case study headings when there is no problem or role", () => {
    renderProjectPage(createReactProject());

    expect(
      screen.queryByRole("heading", { name: "Problem" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "My role" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Key contributions" }),
    ).toBeInTheDocument();
  });
});
