
export function assertNever(value: never): never {
  throw new Error(
    `Unhandled state or action (${typeof value}).`
  );
}
