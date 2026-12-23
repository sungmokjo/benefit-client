import { useEffect, useRef } from 'react';

// 공식 사이트에 다녀온 뒤 신청을 마쳤는지 묻는 창. 신청 여부는 자동으로 알 수 없어서 직접 물어봐요.
// siteName의 기본값은 예시 정책 화면의 누리집입니다.
export default function AppliedDialog({ siteName = '한국장학재단 누리집', onYes, onClose }) {
  const ref = useRef(null);

  // showModal()이 포커스 가두기, Esc로 닫기, 닫은 뒤 포커스 되돌리기를 해 줘요.
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="pd-dialog" aria-labelledby="pd-dialog-title" onCancel={onClose}>
      <h2 id="pd-dialog-title">신청을 마치셨나요?</h2>
      <p>{siteName}을 새 탭으로 열었어요. 신청을 마쳤다면 알려 주세요. 남은 마감과 서류를 이어서 챙겨 드려요.</p>
      <div className="pd-dialog-actions">
        <button type="button" className="sl-btn bx-btn-lg" onClick={onClose}>아직이에요</button>
        <button type="button" className="sl-btn sl-btn-primary bx-btn-lg" onClick={onYes}>네, 신청했어요</button>
      </div>
    </dialog>
  );
}
