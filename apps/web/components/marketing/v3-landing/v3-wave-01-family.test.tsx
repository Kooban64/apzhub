import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { V3ApzprdPillar } from "./v3-pillar-apzprd";
import { V3ApzqepPillar } from "./v3-pillar-apzqep";
import { V3ApzpenPillar } from "./v3-pillar-apzpen";
import { V3Configure } from "./v3-configure";
import { V3Marketplace } from "./v3-marketplace";
import { V3Pricing } from "./v3-pricing";

describe("Wave 1 public commercial family", () => {
  it("APZPRD sells connected work without engines or Documents", () => {
    render(<V3ApzprdPillar />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Run the work." }),
    ).toBeVisible();
    expect(screen.getAllByText("Projects").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Analytics")).toBeVisible();
    expect(screen.queryByText("Documents")).toBeNull();
    expect(screen.queryByText(/Plane|Kimai|Zammad|n8n|Metabase/i)).toBeNull();
    expect(screen.getAllByRole("link", { name: "Talk to us" })[0]).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("APZQEP uses customer language and no fake scores or runners", () => {
    render(<V3ApzqepPillar />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Assure the quality." }),
    ).toBeVisible();
    expect(screen.getByText("Requirements & traceability")).toBeVisible();
    expect(screen.getByText("Human certification")).toBeVisible();
    expect(screen.queryByText("82%")).toBeNull();
    expect(screen.queryByText(/Playwright|Newman|SoR|Phase 7/i)).toBeNull();
  });

  it("APZPEN describes authorised assurance without scanner estate", () => {
    render(<V3ApzpenPillar />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Strengthen the security." }),
    ).toBeVisible();
    expect(screen.getByText("Authorised scope")).toBeVisible();
    expect(screen.queryByText(/Nmap|Burp|OWASP ZAP/i)).toBeNull();
  });

  it("marketplace shows Talk to us and does not invent prices or trials", () => {
    render(<V3Marketplace />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Choose the right starting point.",
      }),
    ).toBeVisible();
    expect(screen.getAllByText("Talk to us").length).toBeGreaterThan(0);
    expect(screen.queryByText(/R\s?1,?299/)).toBeNull();
    expect(screen.queryByText(/free trial/i)).toBeNull();
    expect(screen.queryByText("Documents")).toBeNull();
  });

  it("configuration reviews selection without inventing a price", () => {
    render(<V3Configure packageQuery="pkg.apzqep.starter" />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Confirm what you are starting with.",
      }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { level: 2, name: "APZQEP" })).toBeVisible();
    expect(screen.getByText("Amount confirmed at checkout")).toBeVisible();
    expect(screen.getByTestId("v3-configure-continue")).toHaveAttribute(
      "href",
      "/account?package=pkg.apzqep.starter&plan=plan.business&seats=1",
    );
    expect(screen.queryByText(/PayFast/i)).toBeNull();
  });

  it("pricing refuses invented amounts", () => {
    render(<V3Pricing />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Start with what you need. Add more when you're ready.",
      }),
    ).toBeVisible();
    expect(screen.getByTestId("v3-pricing-talk-to-us")).toHaveAttribute(
      "href",
      "/contact",
    );
    expect(screen.queryByText(/Start trial/i)).toBeNull();
  });
});
