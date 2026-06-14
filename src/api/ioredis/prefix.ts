// 동행복권 당첨번호
export const DH_LOTTERY = 'DH_LOTTERY';

// 채팅방 조회
export const CHAT_ROOM = 'CHAT_ROOM';

// 채팅 메세지 목록 조회
export const CHAT_MESSAGE_HISTORY = 'CHAT_MESSAGE_HISTORY';

// 채팅 메세지 조회
export const CHAT_MESSAGE = 'CHAT_MESSAGE';

// 채팅방 카테고리 조회
export const CHAT_ROOM_CATEGORY = 'CHAT_ROOM_CATEGORY';

// FAQ 종류 조회
export const FAQ_KIND = 'FAQ_KIND';

// 문의 종류 조회
export const INQUIRY_KIND = 'INQUIRY_KIND';

// 약관 종류 조회
export const POLICY_KIND = 'POLICY_KIND';

// 정적 링크 조회
export const STATIC_LINK = 'STATIC_LINK';

export interface IGeoadd {
  name: string;
  latitude: number;
  longitude: number;
}
