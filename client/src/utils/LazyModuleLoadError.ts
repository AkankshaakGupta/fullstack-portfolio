
export class LazyModuleLoadError extends Error {
  constructor(cause: unknown) {
    super("Unable to load the page module.", {
      cause,
    });

    this.name = "LazyModuleLoadError";
  }
}
