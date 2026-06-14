export function createCode(count: number) {
  let str = '';

  for (let i = 0; i < count; i++) {
    //  0~35 를 .toString(36) 으로 36진수로 변환합니다. (36진수는 0~9 10 문자, a~z 26 문자 총 36개 문자
    str += Math.floor(Math.random() * 36).toString(36);
  }

  return str.toUpperCase();
}
