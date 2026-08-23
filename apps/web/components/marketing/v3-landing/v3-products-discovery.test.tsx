import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { V3ProductsDiscovery } from "./v3-products-discovery";

describe("V3ProductsDiscovery", () => {
  it("locks product discovery IA, pillar routes, and exclusions", () => {
    render(<V3ProductsDiscovery />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Choose what your organisation needs.",
      }),
    ).toBeVisible();

    expect(screen.getByRole("link", { name: "Explore APZPRD →" })).toHaveAttribute(
      "href",
      "/products/apzprd",
    );
    expect(screen.getByRole("link", { name: "Explore APZQEP →" })).toHaveAttribute(
      "href",
      "/products/apzqep",
    );
    expect(screen.getByRole("link", { name: "Explore APZPEN →" })).toHaveAttribute(
      "href",
      "/products/apzpen",
    );

    expect(screen.getByRole("link", { name: "Talk to us" })).toHaveAttribute(
      "href",
      "/contact",
    );

    expect(screen.getAllByText("Projects").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Time").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Support").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Workflow").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Knowledge").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Analytics").length).toBeGreaterThanOrEqual(1);

    expect(screen.queryByText("Documents")).toBeNull();
    expect(screen.queryByText(/pricing/i)).toBeNull();
    expect(screen.queryByText(/marketplace/i)).toBeNull();
    expect(screen.queryByText(/free trial/i)).toBeNull();
    expect(screen.queryByText(/get started/i)).toBeNull();
    expect(screen.queryByRole("link", { name: "Explore products" })).toBeNull();
  });
});
