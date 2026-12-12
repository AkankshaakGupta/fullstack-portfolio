
import {
  vi,
} from "vitest";

export function jsonResponse(
  body: unknown,
  status = 200,
  headers: HeadersInit = {}
): Response {
  const responseHeaders = new Headers(headers);

  responseHeaders.set(
    "Content-Type",
    "application/json"
  );

  return new Response(
    JSON.stringify(body),
    {
      status,
      headers: responseHeaders,
    }
  );
}

export type MockApiRoute = {
  method: string;

  path: string;

  respond: (
    input: RequestInfo | URL,
    init?: RequestInit
  ) => Response | Promise<Response>;
};

export function installFetchMock(
  routes: readonly MockApiRoute[]
) {
  const fetchMock = vi.fn<typeof fetch>(
    async (input, init) => {
      const rawUrl =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.href
            : input.url;

      const url = new URL(
        rawUrl,
        "http://localhost"
      );

      const method = (
        init?.method ??
        (input instanceof Request
          ? input.method
          : "GET")
      ).toUpperCase();

      const path =
        url.pathname + url.search;

      const route = routes.find(
        (entry) =>
          entry.method.toUpperCase() === method &&
          entry.path === path
      );

      if (!route) {
        throw new Error(
          `Unexpected mock request: ${method} ${path}`
        );
      }

      return route.respond(input, init);
    }
  );

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
}
