
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  BUNDLE_BUDGETS,
  evaluateBundleBudgets,
} from "./bundle-budgets.mjs";

const validMetrics = {
  ...BUNDLE_BUDGETS,
  detailDeferred: true,
};

test(
  "accepts measurements exactly at budget",
  () => {
    assert.deepEqual(
      evaluateBundleBudgets(validMetrics),
      []
    );
  }
);

for (const key of Object.keys(BUNDLE_BUDGETS)) {
  test(
    `rejects ${key} one byte over budget`,
    () => {
      const violations = evaluateBundleBudgets({
        ...validMetrics,
        [key]: BUNDLE_BUDGETS[key] + 1,
      });

      assert.equal(violations.length, 1);

      assert.ok(
        violations[0].startsWith(`${key}:`)
      );
    }
  );
}

test(
  "rejects a missing or eager details chunk",
  () => {
    const violations = evaluateBundleBudgets({
      ...validMetrics,
      detailDeferred: false,
    });

    assert.equal(violations.length, 1);
  }
);

test(
  "rejects invalid measurements",
  () => {
    const violations = evaluateBundleBudgets({
      ...validMetrics,
      initialJsGzip: NaN,
    });

    assert.equal(violations.length, 1);
  }
);

test(
  "reports multiple violations together",
  () => {
    const violations = evaluateBundleBudgets({
      ...validMetrics,
      initialJsRaw:
        BUNDLE_BUDGETS.initialJsRaw + 1,
      detailDeferred: false,
    });

    assert.equal(violations.length, 2);
  }
);
