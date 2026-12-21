import { Routes, Route, Link } from "react-router";

import App from "./App";

import { ProjectDetailsPage } from "./projectDetail/ProjectDetailsPage";

import { RouteFocus } from "./components/RouteFocus/RouteFocus";

import { RouteErrorBoundary } from "./components/ui/RouteErrorBoundary/RouteErrorBoundary";
import { RouteMetadata } from "./components/RouteMetadata/RouteMetadata";
import { SITE_NAME } from "./data/site";

export function AppRoutes() {
  return (
    <>
      <RouteFocus />
      <RouteErrorBoundary>
        <Routes>
          <Route path="/" element={<App />} />

          <Route path="/projects/:id" element={<ProjectDetailsPage />} />

          <Route
            path="*"
            element={
              <>
                <RouteMetadata
                  title={`Page not found | ${SITE_NAME}`}
                  description="The requested page does not exist."
                  robots="noindex, nofollow"
                />
                <main
                  id="main-content"
                  tabIndex={-1}
                  className="project-details-page"
                >
                  <h1>Page not found</h1>

                  <p>The requested page does not exist.</p>

                  <Link to="/" className="back-link">
                    Back to portfolio
                  </Link>
                </main>
              </>
            }
          />
        </Routes>
      </RouteErrorBoundary>
    </>
  );
}
