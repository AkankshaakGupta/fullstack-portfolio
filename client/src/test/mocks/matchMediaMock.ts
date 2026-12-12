
import { vi } from "vitest";

export function installMatchMediaMock(
  initialDark = false
) {
  let dark = initialDark;

  const target = new EventTarget();

  const mediaQuery = {
    media: "(prefers-color-scheme: dark)",

    get matches() {
      return dark;
    },

    onchange: null,

    addListener: vi.fn(),
    removeListener: vi.fn(),

    addEventListener: vi.fn(
      target.addEventListener.bind(target)
    ),

    removeEventListener: vi.fn(
      target.removeEventListener.bind(target)
    ),

    dispatchEvent:
      target.dispatchEvent.bind(target),
  };

  const matchMedia = vi.fn(
    () => mediaQuery
  );

  vi.stubGlobal("matchMedia", matchMedia);

  function setDark(value: boolean) {
    if (dark === value) {
      return;
    }

    dark = value;

    target.dispatchEvent(
      new Event("change")
    );
  }

  return {
    mediaQuery,
    matchMedia,
    setDark,
  };
}
