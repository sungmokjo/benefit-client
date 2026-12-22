// 겹치지 않는 임의의 값. crypto.randomUUID는 http 주소(localhost 제외)에서 쓸 수 없어 직접 만들어요.
export default function randomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
}
