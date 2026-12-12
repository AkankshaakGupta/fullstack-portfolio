import { Routes, Route, Link } from "react-router";

import App from "./App";

import { ProjectDetailsPage } from "./projectDetailPage/ProjectDetailsPage";

import { RouteFocus } from "./components/RouteFocus/RouteFocus";

import { RouteErrorBoundary } from "./components/ui/RouteErrorBoundary/RouteErrorBoundary";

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
              <main
                id="main-content"
                tabIndex={-1}
                className="project-details-page"
              >
                <h1>Page Not Found</h1>

                <p>The requested page does not exist.</p>

                <Link to="/" className="back-link">
                  Back to portfolio
                </Link>
              </main>
            }
          />
        </Routes>
      </RouteErrorBoundary>
    </>
  );
}
