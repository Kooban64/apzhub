import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({ token: "inv_test" }),
}));

vi.mock("@apzhub/auth", async () => {
  const actual = await vi.importActual<typeof import("@apzhub/auth")>("@apzhub/auth");
  return {
    ...actual,
    signIn: { email: vi.fn() },
    useSession: () => ({ data: null }),
    sendVerificationEmail: vi.fn(),
    requestPasswordReset: vi.fn(),
  };
});

import { LoginForm } from "../../../app/(auth)/login/login-form";
import { ForgotPasswordForm } from "../../../app/(auth)/forgot-password/forgot-password-form";

describe("Wave 3 authentication family", () => {
  it("presents Sign in without generic self-registration or BetterAuth branding", () => {
    render(<LoginForm />);
    expect(screen.getByRole("heading", { name: "Sign in." })).toBeVisible();
    expect(screen.getByRole("link", { name: "Forgot password" })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
    expect(screen.queryByText(/create account/i)).toBeNull();
    expect(screen.queryByText(/BetterAuth/i)).toBeNull();
    expect(screen.queryByText(/Powered by/i)).toBeNull();
  });

  it("keeps forgot-password copy neutral", () => {
    render(<ForgotPasswordForm />);
    expect(screen.getByRole("heading", { name: "Forgot password." })).toBeVisible();
    expect(screen.getByText(/if an account exists/i)).toBeVisible();
  });
});
