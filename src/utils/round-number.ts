// 소숫점 1자리로 반올림
export function roundNumber10(number: number) {
  return Math.round((number + Number.EPSILON) * 10) / 10;
}

// 100 단위 올림
export function ceilNumber100(number: number) {
  return Math.ceil((number + Number.EPSILON) / 100) * 100;
}
