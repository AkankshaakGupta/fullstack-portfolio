
import {
  it,
  expect,
  vi,
  afterEach,
} from "vitest";

import {
  act,
  screen,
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
  createProjectFixtures,
} from "../test/fixtures/projects";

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

it("preserves accessible page structure through module and API loading", async () => {
  const moduleGate = createDeferred<void>();

  const apiGate = createDeferred<Response>();

  vi.doMock(
    "./ProjectDetailsContent",
    async () => {
      await moduleGate.promise;

      return vi.importActual<
        typeof import("./ProjectDetailsContent")
      >("./ProjectDetailsContent");
    }
  );

  const projects = createProjectFixtures();
  const project = projects[1];

  fetchMock
    .mockResolvedValueOnce(
      jsonResponse(createProjectPage(projects, { pageSize: HOME_PAGE_SIZE }))
    )
    .mockReturnValueOnce(
      apiGate.promise
    );

  const { user } = renderWithProviders(
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  );

  const openProject =
    await screen.findByRole("link", {
      name: `Open Project: ${project.title}`,
    });

  await user.click(openProject);

  expect(
    await screen.findByText(
      "Loading project page..."
    )
  ).toBeInTheDocument();

  const main = screen.getByRole("main");

  expect(main).toHaveAttribute(
    "id",
    "main-content"
  );

  expect(main).toHaveFocus();

  expect(
    screen.getAllByRole("main")
  ).toHaveLength(1);

  expect(
    screen.getByRole("status")
  ).toHaveTextContent(
    "Loading project page..."
  );

  expect(fetchMock)
    .toHaveBeenCalledTimes(1);

  await act(async () => {
    moduleGate.resolve(undefined);
  });

  expect(
    await screen.findByText(
      "Loading project..."
    )
  ).toBeInTheDocument();

  expect(
    screen.queryByText(
      "Loading project page..."
    )
  ).not.toBeInTheDocument();

  expect(
    screen.getByRole("main")
  ).toBe(main);

  expect(fetchMock)
    .toHaveBeenCalledTimes(2);

  await act(async () => {
    apiGate.resolve(
      jsonResponse(project)
    );
  });

  expect(
    await screen.findByRole("heading", {
      level: 1,
      name: project.title,
    })
  ).toBeInTheDocument();

  expect(
    screen.queryByRole("status")
  ).not.toBeInTheDocument();

  expect(
    screen.getByRole("main")
  ).toBe(main);

  expect(main).toHaveFocus();

  expect(
    screen.getAllByRole("main")
  ).toHaveLength(1);
});
