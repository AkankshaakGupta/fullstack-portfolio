
import {
  Component,
  useEffect,
  useRef,
  type PropsWithChildren,
} from "react";

import {
  Link,
  useLocation,
} from "react-router";

import {
  StatusMessage,
} from "../StatusMessage/StatusMessage";

type BoundaryState = {
  hasError: boolean;
};

type FallbackProps = {
  onRetry: () => void;
};

function RouteErrorFallback({
  onRetry,
}: FallbackProps) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainRef.current?.focus();
  }, []);

  return (
    <main
      ref={mainRef}
      id="main-content"
      tabIndex={-1}
      className="project-details-page"
    >
      <h1>Something went wrong</h1>

      <StatusMessage
        status="error"
        message="Unable to display this page."
        description="Please try again or return to the portfolio."
        onRetry={onRetry}
      />

      <Link
        to="/"
        className="back-link"
      >
        Back to portfolio
      </Link>
    </main>
  );
}

class RenderErrorBoundary extends Component<
  PropsWithChildren,
  BoundaryState
> {
  state: BoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError():
    BoundaryState {
    return {
      hasError: true,
    };
  }

  private retry = (): void => {
    this.setState({
      hasError: false,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <RouteErrorFallback
          onRetry={this.retry}
        />
      );
    }

    return this.props.children;
  }
}

export function RouteErrorBoundary({
  children,
}: PropsWithChildren) {
  const { pathname } = useLocation();

  return (
    <RenderErrorBoundary key={pathname}>
      {children}
    </RenderErrorBoundary>
  );
}
