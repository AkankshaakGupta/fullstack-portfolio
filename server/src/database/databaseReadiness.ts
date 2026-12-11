
export type ReadinessCheck =
  () => Promise<boolean>;

export function createReadinessCheck(
  checkDatabase: () => Promise<unknown>,
  timeoutMs: number
): ReadinessCheck {
  let inFlight: Promise<boolean> | undefined;

  return async () => {
    if (!inFlight) {
      inFlight = Promise.resolve()
        .then(checkDatabase)
        .then(
          () => true,
          () => false
        )
        .finally(() => {
          inFlight = undefined;
        });
    }

    let timer:
      ReturnType<typeof setTimeout> | undefined;

    try {
      return await Promise.race([
        inFlight,

        new Promise<boolean>((resolve) => {
          timer = setTimeout(
            () => resolve(false),
            timeoutMs
          );
        }),
      ]);
    } finally {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  };
}
