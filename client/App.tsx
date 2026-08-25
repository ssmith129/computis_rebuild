import "./global.css";

import type { ReactElement } from "react";
import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ROUTES, type RoutePath } from "@/routes/manifest";
import Index from "./pages/Index";
import Transactions from "./pages/Transactions";
import Wallets from "./pages/Wallets";
import Clients from "./pages/Clients";
import RuleEngine from "./pages/RuleEngine";
import Exports from "./pages/Exports";
import WalletIngestion from "./pages/WalletIngestion";
import DataAnomalyDetection from "./pages/DataAnomalyDetection";
import Irs8949 from "./pages/Irs8949";
import GainLoss from "./pages/GainLoss";
import Settings from "./pages/Settings";
import Preferences from "./pages/Preferences";
import MyAccount from "./pages/MyAccount";
import HelpPage from "./pages/HelpPage";
import KeyboardShortcuts from "./pages/KeyboardShortcuts";
import DesignSystemShowcase from "./pages/DesignSystemShowcase";
import RenderClassificationInsights from "./pages/RenderClassificationInsights";
import NotFound from "./pages/NotFound";

/**
 * Every path in the manifest must have an element here, and every element here
 * must correspond to a manifest path. `Record<RoutePath, ReactElement>` makes
 * both directions a compile error rather than a runtime surprise.
 */
const ROUTE_ELEMENTS: Record<RoutePath, ReactElement> = {
  "/": <Index />,
  "/transactions": <Transactions />,
  "/wallets": <Wallets />,
  "/clients": <Clients />,
  "/rule-engine": <RuleEngine />,
  "/data-anomaly-detection": <DataAnomalyDetection />,
  "/wallet-ingestion": <WalletIngestion />,
  "/irs-8949": <Irs8949 />,
  "/gain-loss": <GainLoss />,
  "/exports": <Exports />,
  "/settings": <Settings />,
  "/preferences": <Preferences />,
  "/my-account": <MyAccount />,
  "/help": <HelpPage />,
  "/keyboard-shortcuts": <KeyboardShortcuts />,
  "/design-system": <DesignSystemShowcase />,
  "/_render/classification-insights": <RenderClassificationInsights />,
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          {ROUTES.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={ROUTE_ELEMENTS[route.path]}
            />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
