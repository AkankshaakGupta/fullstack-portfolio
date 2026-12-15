import { Component, useEffect, useRef, type PropsWithChildren } from "react";

import { Link, useLocation } from "react-router";

import { StatusMessage } from "../StatusMessage/StatusMessage";

import { LazyModuleLoadError } from "../../../utils/LazyModuleLoadError";

import { Button } from "../Button/Button";
import { RouteMetadata } from "../../RouteMetadata/RouteMetadata";

type BoundaryState = {
  hasError: boolean;
  isModuleLoadError: boolean;
};

type FallbackProps = {
  onRetry: () => void;
  isModuleLoadError: boolean;
};

function RouteErrorFallback({ onRetry, isModuleLoadError }: FallbackProps) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainRef.current?.focus();
  }, []);

  return (
    <>
      <RouteMetadata
        title="Page Error | Akanksha Gupta"
        description="This page could not be displayed."
        robots="noindex, nofollow"
      />
      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className="project-details-page"
      >
        <h1>Something went wrong</h1>

        <StatusMessage
          status="error"
          message={
            isModuleLoadError
              ? "Unable to load the page code."
              : "Unable to display this page."
          }
          description={
            isModuleLoadError
              ? "Reload the page to try loading it again, or return to the portfolio."
              : "Please try again or return to the portfolio."
          }
          onRetry={isModuleLoadError ? undefined : onRetry}
        />

        {isModuleLoadError && (
          <p>
            <Button variant="primary" onClick={() => window.location.reload()}>
              Reload page
            </Button>
          </p>
        )}

        <Link to="/" className="back-link">
          Back to portfolio
        </Link>
      </main>
    </>
  );
}


class RenderErrorBoundary extends Component<
  PropsWithChildren<{ pathname: string }>,
  BoundaryState
> {
  state: BoundaryState = {
    hasError: false,
    isModuleLoadError: false,
  };

  static getDerivedStateFromError(
    error: unknown
  ): BoundaryState {
    return {
      hasError: true,
      isModuleLoadError:
        error instanceof LazyModuleLoadError,
    };
  }

  componentDidUpdate(
    previousProps: PropsWithChildren<{ pathname: string }>,
  ) {
    if (
      previousProps.pathname !== this.props.pathname &&
      this.state.hasError
    ) {
      this.setState({
        hasError: false,
        isModuleLoadError: false,
      });
    }
  }

  private retry = (): void => {
    this.setState({
      hasError: false,
      isModuleLoadError: false,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <RouteErrorFallback
          onRetry={this.retry}
          isModuleLoadError={
            this.state.isModuleLoadError
          }
        />
      );
    }

    return this.props.children;
  }
}


export function RouteErrorBoundary({ children }: PropsWithChildren) {
  const { pathname } = useLocation();

  return (
    <RenderErrorBoundary
      key={pathname}
      pathname={pathname}
    >
      {children}
    </RenderErrorBoundary>
  );
}
