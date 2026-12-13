/** Order checkout and tracking are available only to a signed-in account. */
export function canUseSignedInOrderFlow(userId: string | null | undefined): userId is string {
  return typeof userId === "string" && userId.trim().length > 0;
}