import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { V3Account } from "./v3-account";
import { V3AcquisitionProgress } from "./v3-acquisition-progress";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("Wave 2 acquisition family", () => {
  it("shows one Account → Complete progression", () => {
    render(<V3AcquisitionProgress current="organisation" />);
    expect(screen.getByLabelText("Setup progress")).toHaveTextContent("Account");
    expect(screen.getByLabelText("Setup progress")).toHaveTextContent("Organisation");
    expect(screen.getByLabelText("Setup progress")).toHaveTextContent("Plan");
    expect(screen.getByLabelText("Setup progress")).toHaveTextContent("Payment");
    expect(screen.getByLabelText("Setup progress")).toHaveTextContent("Complete");
  });

  it("refuses generic account creation without commercial selection", () => {
    render(<V3Account registrationOpen />);
    expect(screen.getByTestId("v3-account-missing-selection")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Choose a starting point" }),
    ).toHaveAttribute("href", "/marketplace");
    expect(screen.queryByTestId("register-submit")).toBeNull();
  });
});
