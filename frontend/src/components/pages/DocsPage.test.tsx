import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DocsPage } from "./DocsPage";

function renderDocsPage(initialPath = "/app/docs") {
  const location = memoryLocation({ path: initialPath, record: true });
  return {
    location,
    ...render(
      <TooltipProvider delay={0}>
        <Router hook={location.hook}>
          <DocsPage />
        </Router>
      </TooltipProvider>,
    ),
  };
}

describe("DocsPage", () => {
  it("renders Ukrainian documentation by default and switches between Ukrainian and English", async () => {
    const user = userEvent.setup();
    const { location } = renderDocsPage();

    expect(screen.getByRole("navigation")).toBeInTheDocument();
    const ukBtn = screen.getByRole("button", { name: "Українська" });
    const enBtn = screen.getByRole("button", { name: "English" });
    expect(ukBtn).toHaveAttribute("aria-pressed", "true");
    expect(enBtn).toHaveAttribute("aria-pressed", "false");

    const gettingStartedUk = screen.getByRole("button", { name: "Повний посібник із початку роботи" });
    await user.click(gettingStartedUk);
    expect(location.history.at(-1)).toBe("/app/docs?doc=guide%2Fgetting-started");

    await user.click(enBtn);
    expect(enBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Complete Getting Started Guide" })).toBeInTheDocument();
  });

  it("filters sidebar pages by search query", async () => {
    const user = userEvent.setup();
    renderDocsPage();

    const searchInput = screen.getByRole("searchbox", { name: "Пошук у документації" });
    await user.type(searchInput, "PostgreSQL");

    expect(screen.getByRole("button", { name: "Міграція з SQLite на PostgreSQL" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Експорт чернетки Jianying" })).not.toBeInTheDocument();
  });
});
