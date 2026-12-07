
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

export type AsyncResourceState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: unknown };

type ResourceLoader<T> = (
  signal: AbortSignal
) => Promise<T>;

type ResourceRequest<T> = {
  load: ResourceLoader<T>;
  attempt: number;
};

type ResourceSnapshot<T> = {
  request: ResourceRequest<T>;
  state: AsyncResourceState<T>;
};

export function useAsyncResource<T>(
  load: ResourceLoader<T>
) {
  const [attempt, setAttempt] = useState(0);

  const request = useMemo(
    () => ({ load, attempt }),
    [load, attempt]
  );

  const [snapshot, setSnapshot] =
    useState<ResourceSnapshot<T> | null>(null);

  const retry = useCallback(() => {
    setAttempt((previous) => previous + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    async function execute() {
      try {
        const data = await request.load(
          controller.signal
        );

        if (active && !controller.signal.aborted) {
          setSnapshot({
            request,
            state: {
              status: "success",
              data,
            },
          });
        }
      } catch (error: unknown) {
        if (active && !controller.signal.aborted) {
          setSnapshot({
            request,
            state: {
              status: "error",
              error,
            },
          });
        }
      }
    }

    void execute();

    return () => {
      active = false;
      controller.abort();
    };
  }, [request]);

  const state: AsyncResourceState<T> =
    snapshot !== null &&
    snapshot.request === request
      ? snapshot.state
      : { status: "loading" };

  return {
    state,
    retry,
  };
}
