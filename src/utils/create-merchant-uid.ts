export function createMerchantUid(userId: string) {
  return `${userId}_${new Date().getTime()}`;
}
