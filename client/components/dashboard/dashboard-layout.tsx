import { ReactNode } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { DashboardContent } from "./dashboard-content";

interface DashboardLayoutProps {
  /**
   * Page body. When omitted the component falls back to <DashboardContent />,
   * preserving the behaviour of routes that intentionally render the dashboard.
   *
   * Previously this prop did not exist: every page that passed children had them
   * silently discarded, so /my-account, /help, /keyboard-shortcuts and
   * /design-system all rendered the dashboard (UX Audit F-01).
   */
  children?: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return <AppLayout>{children ?? <DashboardContent />}</AppLayout>;
}
