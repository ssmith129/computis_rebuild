import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Download,
  FileText,
  HelpCircle,
  Keyboard,
  Palette,
  Settings,
  SlidersHorizontal,
  TrendingUp,
  Upload,
  User,
  Users,
  Wallet,
  Workflow,
} from "lucide-react";

/**
 * Single source of truth for routing AND navigation.
 *
 * Before this existed, `App.tsx` routed 17 paths while `sidebar.tsx` hardcoded
 * three separate arrays. Three routed workflows appeared in no navigation at all
 * (UX Audit F-01 / Design Critique P1-4) and active state was a string prop
 * threaded through every page, so renaming a label silently broke highlighting.
 *
 * Every route must declare a `group`. "hidden" is a deliberate, reviewable
 * choice — omitting the field is a type error, which is what stops the orphan
 * class from re-forming.
 */

export type NavGroupId =
  | "work"
  | "automation"
  | "data"
  | "reports"
  | "settings"
  | "help";

export type RouteGroup = NavGroupId | "hidden";

export interface RouteDef {
  /** URL path. Also the key used to look up the page element. */
  readonly path: string;
  /** Human label used in nav, tooltips and document title. */
  readonly title: string;
  readonly icon: LucideIcon;
  readonly group: RouteGroup;
  /** Only rendered in nav when running a dev build. */
  readonly devOnly?: boolean;
  /**
   * Match this path exactly when computing active state. Defaults to true.
   * Set false for a section root that should stay active on its children.
   */
  readonly exact?: boolean;
  /** Why a route is deliberately absent from navigation. */
  readonly hiddenReason?: string;
}

export const NAV_GROUPS: ReadonlyArray<{
  readonly id: NavGroupId;
  readonly label: string;
  /** Groups without a label render flat, with no collapsible header. */
  readonly collapsible: boolean;
}> = [
  { id: "work", label: "", collapsible: false },
  { id: "automation", label: "Automation", collapsible: true },
  { id: "data", label: "Data", collapsible: true },
  { id: "reports", label: "Reports", collapsible: true },
  { id: "settings", label: "Settings", collapsible: true },
  { id: "help", label: "Help & Account", collapsible: true },
];

export const ROUTES = [
  { path: "/", title: "Dashboard", icon: BarChart3, group: "work" },
  {
    path: "/transactions",
    title: "Transactions",
    icon: ArrowLeftRight,
    group: "work",
  },
  {
    path: "/wallets",
    title: "Wallets and Exchanges",
    icon: Wallet,
    group: "work",
  },
  { path: "/clients", title: "Clients", icon: Users, group: "work" },

  // Automation — Rule Engine promoted out of Settings (Design Critique P1-4:
  // it is an operational workflow, not a setting). Anomaly Detection surfaced
  // from Dashboard-card-only.
  {
    path: "/rule-engine",
    title: "Rule Engine",
    icon: Workflow,
    group: "automation",
  },
  {
    path: "/data-anomaly-detection",
    title: "Anomaly Detection",
    icon: AlertTriangle,
    group: "automation",
  },

  // Data — surfaced from Dashboard-card-only.
  {
    path: "/wallet-ingestion",
    title: "Wallet Ingestion",
    icon: Upload,
    group: "data",
  },

  { path: "/irs-8949", title: "IRS 8949", icon: FileText, group: "reports" },
  { path: "/gain-loss", title: "Gain/Loss", icon: TrendingUp, group: "reports" },
  { path: "/exports", title: "Exports", icon: Download, group: "reports" },

  {
    path: "/settings",
    title: "General Settings",
    icon: Settings,
    group: "settings",
  },
  {
    path: "/preferences",
    title: "Preferences",
    icon: SlidersHorizontal,
    group: "settings",
  },

  { path: "/my-account", title: "My Account", icon: User, group: "help" },
  { path: "/help", title: "Help", icon: HelpCircle, group: "help" },
  {
    path: "/keyboard-shortcuts",
    title: "Keyboard Shortcuts",
    icon: Keyboard,
    group: "help",
  },

  {
    path: "/design-system",
    title: "Design System",
    icon: Palette,
    group: "help",
    devOnly: true,
  },
  {
    path: "/_render/classification-insights",
    title: "Classification Insights (render target)",
    icon: BarChart3,
    group: "hidden",
    hiddenReason:
      "Internal render target used by scripts/capture-classification-insights.mjs, not a user destination.",
  },
] as const satisfies readonly RouteDef[];

export type RoutePath = (typeof ROUTES)[number]["path"];

const isDev = import.meta.env?.DEV ?? false;

/** Routes that should appear in navigation, in manifest order. */
export function navRoutes(): readonly RouteDef[] {
  return (ROUTES as readonly RouteDef[]).filter(
    (route) => route.group !== "hidden" && (!route.devOnly || isDev),
  );
}

export function routesInGroup(group: NavGroupId): readonly RouteDef[] {
  return navRoutes().filter((route) => route.group === group);
}

/** Nav groups that have at least one visible route. */
export function populatedNavGroups() {
  return NAV_GROUPS.filter((group) => routesInGroup(group.id).length > 0);
}

/**
 * Active-state test. Exact by default; a route marked `exact: false` stays
 * active for its descendants.
 */
export function isRouteActive(route: RouteDef, pathname: string): boolean {
  if (route.path === "/") return pathname === "/";
  if (route.exact === false) {
    return pathname === route.path || pathname.startsWith(`${route.path}/`);
  }
  return pathname === route.path;
}

export function routeByPath(pathname: string): RouteDef | undefined {
  return ROUTES.find((route) => isRouteActive(route, pathname));
}
