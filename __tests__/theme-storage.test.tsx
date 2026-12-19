import { fireEvent, render, screen } from "@testing-library/react";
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
});
