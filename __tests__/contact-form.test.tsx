import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { useEffect } from "react";

jest.mock("next/script", () => ({
  __esModule: true,
  default: function MockScript({ src, onReady }: { src: string; onReady?: () => void }) {
    useEffect(() => onReady?.(), [onReady]);
    return <script data-testid="turnstile-script" src={src} />;
  },
}));

let issueToken: ((token: string) => void) | null = null;

beforeEach(() => {
  issueToken = null;
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "test-site-key";
  window.turnstile = {
    render: (_container, options) => {
      issueToken = options.callback;
      return "widget-1";
    },
    remove: jest.fn(),
    reset: jest.fn(),
  };
  global.fetch = jest.fn(async () => ({ ok: true }) as Response) as typeof fetch;
});

async function renderForm() {
  const { default: ContactForm } = await import("../components/about/ContactForm");
  render(<ContactForm />);
}

function fillValidMessage() {
  fireEvent.change(screen.getByLabelText(/^Name/), { target: { value: "Ada" } });
  fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Hello there, Nahiyan!" } });
}

describe("contact form", () => {
  it("does not load Cloudflare Turnstile for an invalid or unsent form", async () => {
    await renderForm();
    fireEvent.focus(screen.getByLabelText(/^Name/));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("Please write at least 10 characters.")).toBeTruthy();
    expect(screen.queryByTestId("turnstile-script")).toBeNull();
  });

  it("loads Turnstile on Send and delivers the message once verified", async () => {
    await renderForm();
    fillValidMessage();
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByTestId("turnstile-script")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Checking…" })).toBeDisabled();
    expect(global.fetch).not.toHaveBeenCalled();

    await waitFor(() => expect(issueToken).not.toBeNull());
    await act(async () => issueToken?.("verified-token"));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("your message has been sent"));
    const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({
      name: "Ada",
      email: "ada@example.com",
      message: "Hello there, Nahiyan!",
      turnstileToken: "verified-token",
    });
  });
});
