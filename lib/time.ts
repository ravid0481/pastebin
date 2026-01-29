export function getNowMs(
  testNowHeader?: string | null
): number {
  if (process.env.TEST_MODE === "1" && testNowHeader) {
    return Number(testNowHeader);
  }
  return Date.now();
}
