// unix time convert
export function convertUnixTime(date: Date) {
  return Math.floor(date.getTime() / 1000);
}
