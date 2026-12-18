import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";

jest.mock("next/script", () => ({
  __esModule: true,
  default: ({ src }: { src: string }) => <script data-testid="turnstile-script" src={src} />,
}));

describe("contact form", () => {
  it("loads Cloudflare Turnstile only after the visitor focuses the form", async () => {
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "test-site-key";
    const { default: ContactForm } = await import("../components/about/ContactForm");
    render(<ContactForm />);

    expect(screen.queryByTestId("turnstile-script")).toBeNull();
    fireEvent.focus(screen.getByLabelText("Name"));
    expect(screen.getByTestId("turnstile-script")).toBeTruthy();
  });
});
