import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";
import ThemeToggle from "../components/ThemeToggle";
import ColorPalette from "../components/ColorPalette";

describe("theme storage", () => {
  it("saves theme and accent only after the visitor chooses them", () => {
    window.localStorage.clear();
    window.matchMedia = jest.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    render(<><ThemeToggle /><ColorPalette /></>);

    expect(window.localStorage.length).toBe(0);

    fireEvent.click(screen.getByRole("button", { name: /^Switch to/ }));
    fireEvent.click(screen.getByRole("button", { name: "Choose accent color" }));
    fireEvent.click(screen.getByRole("button", { name: "Use Green accent" }));

    expect(window.localStorage.getItem("theme")).toBe("dark");
    expect(window.localStorage.getItem("accent")).toBe("green");
  });

  it("uses theme and color from the URL without saving them", () => {
    window.localStorage.clear();
    window.localStorage.setItem("accent", "pink");
    window.history.pushState({}, "", "/?theme=dark&color=amber");
    window.matchMedia = jest.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    render(<><ThemeToggle /><ColorPalette /></>);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.accent).toBe("amber");
    expect(window.localStorage.getItem("theme")).toBeNull();
    expect(window.localStorage.getItem("accent")).toBe("pink");
    window.history.pushState({}, "", "/");
  });

  it("keeps two toggles and palettes in step", async () => {
    window.localStorage.clear();
    window.matchMedia = jest.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    render(<><ThemeToggle /><ColorPalette /><ThemeToggle /><ColorPalette /></>);

    fireEvent.click(screen.getAllByRole("button", { name: /^Switch to/ })[0]);
    await waitFor(() =>
      expect(screen.getAllByRole("button", { name: "Switch to light theme" })).toHaveLength(2),
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Switch to light theme" })[1]);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
