// flat 커스텀 함수
export function customFlat(arr: any[][]) {
  return arr.reduce((a, c) => [...a, ...c], []);
}
