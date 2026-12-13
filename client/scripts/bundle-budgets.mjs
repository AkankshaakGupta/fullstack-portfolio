
export const BUNDLE_BUDGETS = Object.freeze({
  initialJsRaw: 320 * 1024,
  initialJsGzip: 100 * 1024,
  initialCssGzip: 6 * 1024,
});

export function evaluateBundleBudgets(metrics) {
  const violations = [];

  for (const [key, limit] of Object.entries(
    BUNDLE_BUDGETS
  )) {
    const actual = metrics[key];

    if (
      !Number.isSafeInteger(actual) ||
      actual < 0
    ) {
      violations.push(
        `${key}: invalid byte measurement`
      );
    } else if (actual > limit) {
      violations.push(
        `${key}: ${(actual / 1024).toFixed(2)} KiB exceeds ${limit / 1024} KiB`
      );
    }
  }

  if (metrics.detailDeferred !== true) {
    violations.push(
      "ProjectDetailsContent must remain a deferred entry outside the initial graph."
    );
  }

  return violations;
}
