// 금액 입력칸(상황 입력, 소득 분석)에서 같이 쓰는 함수들입니다.

// '2500000' → '2,500,000'
export function withCommas(digits) {
  return digits.replace(/\B(?=(\d{3})+$)/g, ',');
}

// 입력칸(onChange의 event)에 쉼표를 다시 찍고, 숫자만 남긴 값을 돌려줘요.
// 화면이 다시 그려지기 전에 글자와 커서를 맞춰 둬서, 금액 가운데를 고쳐도 커서가 끝으로 가지 않아요.
export function readAmount({ target, nativeEvent }, maxLength) {
  let digits = target.value.replace(/\D/g, '');
  let caret = target.value.slice(0, target.selectionStart).replace(/\D/g, '').length; // 커서 앞의 숫자 개수
  // 맨 앞 숫자를 지우고 다시 쓰는 중('2,000,000' → '000,000')이면 뒤의 0을 남겨 둬요.
  if (caret > 0) {
    const zeros = digits.match(/^0*(?=\d)/)[0].length;
    digits = digits.slice(zeros);
    caret = Math.max(caret - zeros, 0);
  }
  digits = digits.slice(0, maxLength);

  const text = withCommas(digits);
  let position = 0;
  for (let count = 0; count < caret && position < text.length; position += 1) {
    if (text[position] !== ',') count += 1;
  }
  // Delete 키로 쉼표를 지우면 쉼표를 건너뛰어요. 안 그러면 커서가 쉼표 앞에 계속 머물러요.
  if (nativeEvent.inputType === 'deleteContentForward' && text[position] === ',') position += 1;
  target.value = text;
  target.setSelectionRange(position, position);
  return digits;
}
