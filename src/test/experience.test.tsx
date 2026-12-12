import MediaLightbox from "@/components/shared/MediaLightbox";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { thumbnail } from "@/components/hub/thumbs";
import Services from "@/pages/Services";
import About from "@/pages/About";
import CinematicImpactFilms from "@/pages/CinematicImpactFilms";
import SignatureProduction from "@/pages/SignatureProduction";
import ImpactMediaHub from "@/pages/ImpactMediaHub";
import { hubs } from "@/data/hubs";

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
afterEach(cleanup);

function visit(Page: () => JSX.Element) {
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Page /></MemoryRouter>);
}

describe("Service discovery", () => {
  it("shows the correct recommendation and preserves the selected directory filter", () => {
    visit(Services);
    fireEvent.click(screen.getByRole("button", { name: "Nonprofits" }));
    expect(screen.queryByText("Strategic Advisory")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Share a program/ }));
    expect(screen.getByRole("link", { name: /Explore service/ })).toHaveAttribute("href", "/impact-media-hub");
    expect(screen.getByRole("button", { name: "Nonprofits", pressed: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Corporate" }));
    expect(screen.getByText("Strategic Advisory")).toBeInTheDocument();
    expect(screen.queryByText("Workshops & Training")).toBeNull();
  });

  it("describes the exact split when comparing on-set and finished images", () => {
    visit(About);
    const input = screen.getByRole("slider");
    fireEvent.change(input, { target: { value: "73" } });
    expect(input).toHaveAttribute("aria-valuetext", "73% behind the scenes");
  });

  for (const page of [CinematicImpactFilms, SignatureProduction]) {
    it(page.name + " offers six watchable stills without opening a remote player", () => {
      visit(page);
      const triggers = screen.getAllByRole("button", { name: /^Watch / });
      expect(triggers).toHaveLength(6);
      for (const button of triggers) expect(button.querySelector("img")).toHaveAttribute("src");
      expect(document.querySelector("iframe")).toBeNull();
      expect(document.querySelector("video[src]")).toBeNull();
    });
  }
});

describe("Media hubs", () => {
  it("exposes just the active card to keyboard and screen reader users", () => {
    visit(ImpactMediaHub);
    for (const [index, name] of ["Black Creek", "CAFCAN", "Newtonbrook"].entries()) {
      fireEvent.click(screen.getByRole("button", { name }));
      const card = screen.getByRole("link", { name: /Open hub/ });
      expect(card).toHaveAttribute("href", Object.values(hubs)[index].path);
      expect(card).toHaveAttribute("tabindex", "0");
    }
  });

  it("has a local WebP for each gallery original, including names with multiple dots", () => {
    const originals = Object.keys(import.meta.glob("../assets/hub/**/photos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}"));
    expect(originals.length).toBeGreaterThan(300);
    expect(originals.filter(path => !thumbnail(path))).toEqual([]);
  });
});

describe("Gallery viewer", () => {
  it("navigates only the current medium, even if a download moved focus", () => {
    const navigate = vi.fn();
    const close = vi.fn();
    render(<MediaLightbox items={[
      { type: "photo", src: "first.jpg", title: "First" },
      { type: "video", src: "123", title: "Program film" },
      { type: "photo", src: "second.jpg", title: "Second" },
    ]} currentIndex={0} onClose={close} onNavigate={navigate} />);
    expect(screen.getByRole("dialog", { name: "First" })).toBeVisible();
    expect(screen.getByText("1 / 2")).toBeVisible();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(navigate).toHaveBeenCalledWith(2);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(close).toHaveBeenCalled();
  });
});
