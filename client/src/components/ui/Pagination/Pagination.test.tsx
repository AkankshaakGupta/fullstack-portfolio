
import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from
  "@testing-library/user-event";

import type {
  ProjectPagination,
} from "@portfolio/contracts";

import {
  Pagination,
} from "./Pagination";

const pagination: ProjectPagination = {
  page: 1,
  pageSize: 10,
  total: 23,
  totalPages: 3,
  hasNextPage: true,
  hasPreviousPage: false,
};

describe("Pagination", () => {
  it("disables Previous on the first page", () => {
    render(
      <Pagination
        pagination={pagination}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "Previous",
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", {
        name: "Next",
      }),
    ).toBeEnabled();
  });

  it("requests the next page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        pagination={pagination}
        onPageChange={onPageChange}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Next",
      }),
    );

    expect(onPageChange)
      .toHaveBeenCalledWith(2);
  });

  it("requests the previous page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        pagination={{
          ...pagination,
          page: 2,
          hasPreviousPage: true,
        }}
        onPageChange={onPageChange}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Previous",
      }),
    );

    expect(onPageChange)
      .toHaveBeenCalledWith(1);
  });

  it("disables Next on the last page", () => {
    render(
      <Pagination
        pagination={{
          ...pagination,
          page: 3,
          hasNextPage: false,
          hasPreviousPage: true,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "Next",
      }),
    ).toBeDisabled();
  });

  it("hides pagination when there are no results", () => {
    render(
      <Pagination
        pagination={{
          ...pagination,
          total: 0,
          totalPages: 0,
          hasNextPage: false,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("navigation"),
    ).not.toBeInTheDocument();
  });

  it("supports recovery from an out-of-range page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        pagination={{
          ...pagination,
          page: 10,
          hasNextPage: false,
          hasPreviousPage: true,
        }}
        onPageChange={onPageChange}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Go to First Page",
      }),
    );

    expect(onPageChange)
      .toHaveBeenCalledWith(1);
  });

  it("displays the current and last page on the middle page", () => {
    render(
      <Pagination
        pagination={{
          ...pagination,
          page: 2,
          hasNextPage: true,
          hasPreviousPage: true,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("status"),
    ).toHaveTextContent("Page 2 of 3");

    expect(
      screen.getByRole("button", { name: "Previous" }),
    ).toBeEnabled();

    expect(
      screen.getByRole("button", { name: "Next" }),
    ).toBeEnabled();
  });

  it("prevents navigation beyond the shared maximum page", () => {
    render(
      <Pagination
        pagination={{
          ...pagination,
          page: 1000,
          totalPages: 1000,
          hasNextPage: true,
          hasPreviousPage: true,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("status"),
    ).toHaveTextContent("Page 1000 of 1000");

    expect(
      screen.getByRole("button", { name: "Next" }),
    ).toBeDisabled();
  });
});
