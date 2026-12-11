
export type AppErrorCode =
  | "PROJECT_LIST_FAILED"
  | "PROJECT_LOOKUP_FAILED"
  | "CONTACT_PERSISTENCE_FAILED"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode) {
    super(code);

    this.name = "AppError";
    this.code = code;
  }
}
