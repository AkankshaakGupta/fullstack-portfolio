import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { Certifications, type Certification } from "./Certifications";

const certifications: Certification[] = [
  {
    id: "angular",
    title: "Angular – The Complete Guide",
    issuer: "Udemy",
    issued: "July 2023",
    url: "https://ude.my/UC-example",
    linkLabel: "Verify certificate",
  },
  {
    id: "ai",
    title: "Certified AI Solutions Builder",
    issuer: "be10x",
    issued: "December 2026",
    url: "/certificates/ai-solutions-builder.pdf",
    linkLabel: "View certificate",
  },
];

describe("Certifications", () => {
  it("lists each certification with its issuer, date and a link", () => {
    render(<Certifications certifications={certifications} />);

    const section = screen.getByRole("region", { name: "Certifications" });
    const items = within(section).getAllByRole("listitem");

    expect(items).toHaveLength(2);
    expect(within(items[0]).getByText("Udemy · July 2023")).toBeVisible();

    const verify = within(items[0]).getByRole("link", {
      name: "Verify certificate: Angular – The Complete Guide (opens in a new tab)",
    });
    expect(verify).toHaveAttribute("href", "https://ude.my/UC-example");
    expect(verify).toHaveAttribute("target", "_blank");
    expect(verify).toHaveAttribute("rel", "noopener noreferrer");

    expect(
      within(items[1]).getByRole("link", {
        name: "View certificate: Certified AI Solutions Builder (opens in a new tab)",
      }),
    ).toHaveAttribute("href", "/certificates/ai-solutions-builder.pdf");
  });
});
