import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  ROUTES,
  isRouteActive,
  navRoutes,
  routeByPath,
} from "@/routes/manifest";
import MyAccount from "@/pages/MyAccount";
import HelpPage from "@/pages/HelpPage";
import KeyboardShortcuts from "@/pages/KeyboardShortcuts";
import Index from "@/pages/Index";
import NotFound from "@/pages/NotFound";

function renderAt(path: string, element: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={path} element={element} />
          </Routes>
        </MemoryRouter>
      </TooltipProvider>
    </QueryClientProvider>,
  );
}

describe("route manifest", () => {
  it("declares a group for every route", () => {
    for (const route of ROUTES) {
      expect(route.group, `${route.path} has no group`).toBeTruthy();
    }
  });

  it("has no duplicate paths", () => {
    const paths = ROUTES.map((r) => r.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("documents a reason for every hidden route", () => {
    for (const route of ROUTES) {
      if (route.group === "hidden") {
        expect(route.hiddenReason, `${route.path} is hidden with no reason`)
          .toBeTruthy();
      }
    }
  });

  it("surfaces the previously orphaned workflows in navigation", () => {
    const navPaths = navRoutes().map((r) => r.path);
    // Design Critique P1-4: reachable only by direct URL before this phase.
    expect(navPaths).toContain("/data-anomaly-detection");
    expect(navPaths).toContain("/wallet-ingestion");
  });

  it("groups Rule Engine under Automation, not Settings", () => {
    const ruleEngine = ROUTES.find((r) => r.path === "/rule-engine");
    expect(ruleEngine?.group).toBe("automation");
  });

  it("matches the dashboard only at the root path", () => {
    const dashboard = ROUTES.find((r) => r.path === "/")!;
    expect(isRouteActive(dashboard, "/")).toBe(true);
    expect(isRouteActive(dashboard, "/transactions")).toBe(false);
  });

  it("resolves a path back to its route", () => {
    expect(routeByPath("/exports")?.title).toBe("Exports");
    expect(routeByPath("/nope")).toBeUndefined();
  });
});

describe("pages render their own content (UX Audit F-01)", () => {
  it("/my-account is not the dashboard", () => {
    renderAt("/my-account", <MyAccount />);
    expect(
      screen.queryByRole("heading", { name: /^dashboard$/i }),
    ).not.toBeInTheDocument();
    expect(document.body.textContent).toMatch(/account/i);
  });

  it("/help is not the dashboard", () => {
    renderAt("/help", <HelpPage />);
    expect(
      screen.queryByRole("heading", { name: /^dashboard$/i }),
    ).not.toBeInTheDocument();
    expect(document.body.textContent).toMatch(/help/i);
  });

  it("/keyboard-shortcuts is not the dashboard", () => {
    renderAt("/keyboard-shortcuts", <KeyboardShortcuts />);
    expect(
      screen.queryByRole("heading", { name: /^dashboard$/i }),
    ).not.toBeInTheDocument();
    expect(document.body.textContent).toMatch(/shortcut/i);
  });

  it("the dashboard still renders the dashboard", () => {
    renderAt("/", <Index />);
    expect(document.body.textContent).toMatch(/dashboard/i);
  });
});

describe("NotFound", () => {
  it("keeps the user inside the app shell", () => {
    renderAt("/zzz-does-not-exist", <NotFound />);
    // The sidebar is part of the shell; its nav links must still be present.
    expect(
      screen.getByRole("link", { name: /transactions/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /go to dashboard/i }),
    ).toBeInTheDocument();
  });
});
