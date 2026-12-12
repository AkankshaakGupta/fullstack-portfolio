
import type {
  ComponentType,
  PropsWithChildren,
  ReactElement,
} from "react";

import {
  render,
  type RenderOptions,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { MemoryRouter } from "react-router";

type ProviderWrapper =
  ComponentType<PropsWithChildren>;

type CustomRenderOptions =
  Omit<RenderOptions, "wrapper"> & {
    route?: string;

    withRouter?: boolean;

    provider?: ProviderWrapper;
  };

export function renderWithProviders(
  ui: ReactElement,
  options: CustomRenderOptions = {}
) {
  const {
    route = "/",
    withRouter = true,
    provider: Provider,
    ...renderOptions
  } = options;

  function Wrapper({
    children,
  }: PropsWithChildren) {
    const content = Provider
      ? <Provider>{children}</Provider>
      : children;

    if (!withRouter) {
      return <>{content}</>;
    }

    return (
      <MemoryRouter initialEntries={[route]}>
        {content}
      </MemoryRouter>
    );
  }

  const user = userEvent.setup();

  return {
    user,

    ...render(ui, {
      ...renderOptions,
      wrapper: Wrapper,
    }),
  };
}
