
import { lazy, Suspense } from "react";

import { StatusMessage } from "../components/ui/StatusMessage/StatusMessage";

import {
  LazyModuleLoadError,
} from "../utils/LazyModuleLoadError";

import "./ProjectDetailsPage.css";


const LazyProjectDetailsContent = lazy(
  () =>
    import("./ProjectDetailsContent")
      .then((module) => ({
        default: module.ProjectDetailsContent,
      }))
      .catch((error: unknown) => {
        throw new LazyModuleLoadError(error);
      })
);


export function ProjectDetailsPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="project-details-page"
    >
      <Suspense
        fallback={
          <section>
            <h1>Project Details</h1>

            <StatusMessage
              status="loading"
              message="Loading project page..."
              description="Preparing project details."
            />
          </section>
        }
      >
        <LazyProjectDetailsContent />
      </Suspense>
    </main>
  );
}
