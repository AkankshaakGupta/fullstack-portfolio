
import {
  it,
  expect,
  vi,
  afterEach,
} from "vitest";

import {
  act,
  screen,
  waitFor,
} from "@testing-library/react";

import { AppRoutes } from "../AppRoutes";

import {
  ThemeProvider,
} from "../components/context/ThemeProvider";

import {
  renderWithProviders,
} from "../test/renderWithProviders";

import {
  createDeferred,
} from "../test/helpers/deferred";

import {
  createProjectPage,
} from "../test/fixtures/projectPage";

import { HOME_PAGE_SIZE } from "../utils/projectPageQuery";

import {
  setupFetchMock,
  jsonResponse,
} from "../test/apiTestUtils";

const fetchMock = setupFetchMock();

afterEach(() => {
  vi.doUnmock("./ProjectDetailsContent");

  delete document.documentElement.dataset.theme;
});

it("provides reload and navigation recovery for a rejected lazy import", async () => {
  const moduleGate = createDeferred<void>();

  vi.doMock(
    "./ProjectDetailsContent",
    async () => {
      await moduleGate.promise;

      throw new Error(
        "TEST_INTERNAL_MODULE_FAILURE"
      );
    }
  );

  fetchMock.mockResolvedValueOnce(
    jsonResponse(createProjectPage([], { pageSize: HOME_PAGE_SIZE }))
  );

  const { user } = renderWithProviders(
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>,
    {
      route: "/projects/2",
      onCaughtError: vi.fn(),
    }
  );

  expect(
    await screen.findByText(
      "Loading project page..."
    )
  ).toBeInTheDocument();

  expect(fetchMock)
    .not.toHaveBeenCalled();

  await act(async () => {
    moduleGate.resolve(undefined);
  });

  expect(
    await screen.findByRole("alert")
  ).toHaveTextContent(
    "Unable to load the page code."
  );

  await waitFor(() => {
    expect(
      screen.getByRole("main")
    ).toHaveFocus();
  });

  expect(
    screen.getByRole("button", {
      name: "Reload page",
    })
  ).toBeEnabled();

  expect(
    screen.queryByRole("button", {
      name: "Try Again",
    })
  ).not.toBeInTheDocument();

  expect(
    screen.queryByText(
      "TEST_INTERNAL_MODULE_FAILURE"
    )
  ).not.toBeInTheDocument();

  expect(fetchMock)
    .not.toHaveBeenCalled();

  await user.click(
    screen.getByRole("link", {
      name: "Back to portfolio",
    })
  );

  expect(
    await screen.findByText(
      "No matching projects found."
    )
  ).toBeInTheDocument();

  expect(
    screen.queryByText("Unable to load the page code.")
  ).not.toBeInTheDocument();

  expect(fetchMock)
    .toHaveBeenCalledTimes(1);

  expect(fetchMock)
    .toHaveBeenCalledWith(
      "/api/projects/page?page=1&pageSize=2&search=&technology=All",
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      })
    );
});
