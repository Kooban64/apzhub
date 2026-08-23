import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { V3LandingHome } from "./v3-landing-home";

describe("V3LandingHome", () => {
  it("locks the homepage proposition and Explore products CTA", () => {
    render(<V3LandingHome />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "One workspace. Everything your organisation needs to get work done.",
      }),
    ).toBeVisible();

    const explore = screen.getAllByRole("link", { name: "Explore products" });
    expect(explore.length).toBeGreaterThanOrEqual(1);
    for (const link of explore) {
      expect(link).toHaveAttribute("href", "/products");
    }

    expect(screen.getByRole("link", { name: "Talk to us" })).toHaveAttribute(
      "href",
      "/contact",
    );
    expect(screen.queryByRole("link", { name: /see how it works/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /pricing/i })).toBeNull();
    expect(screen.queryByText(/all systems operational/i)).toBeNull();
    expect(screen.getByText(/illustrative composition/i)).toBeVisible();
    expect(screen.queryByText("Documents")).toBeNull();
  });
});
