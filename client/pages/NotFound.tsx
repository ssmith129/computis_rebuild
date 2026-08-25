import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { FileQuestion } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";

/**
 * Rendered inside the app shell. Previously this page replaced the whole
 * application — no sidebar, no header — so a mistyped URL evicted the user
 * from the product with only a "Return to Home" link (UX Audit, Appendix B
 * heuristic 9).
 */
const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <AppLayout>
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="max-w-md text-center">
          <FileQuestion
            className="mx-auto h-10 w-10 text-muted-foreground"
            aria-hidden="true"
          />
          <h1 className="mt-4 text-heading-lg font-semibold">Page not found</h1>
          <p className="mt-2 text-body-md text-muted-foreground">
            There is no page at{" "}
            <code className="font-mono text-body-sm">{location.pathname}</code>.
            Use the sidebar to pick a destination, or head back to the dashboard.
          </p>
          <Button asChild className="mt-6">
            <Link to="/">Go to Dashboard</Link>
          </Button>
        </div>
      </main>
    </AppLayout>
  );
};

export default NotFound;
