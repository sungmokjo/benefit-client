function WaitingRoomPage() {
  return (
    <div className="p-4">
      <h1>토론 대기방</h1>

      {/* 방 정보 */}
      <div className="mb-2">
        <p>방 번호: (방 정보 표시 영역)</p>
        <p>참여 인원: (참여자 목록 표시 영역)</p>
      </div>

      {/* 주제 설정 */}
      <div className="mb-2">
        <label>주제 설정 (랜덤 또는 수기 입력)</label>
        <br />
        <input type="text" placeholder="토론 주제를 입력하세요" />
        <button>주제 랜덤 설정</button>
      </div>

      {/* 방장 권한 관련 버튼 */}
      <div className="mb-2">
        <button>방장 권한 넘기기</button>
        <button>유저 강퇴</button>
      </div>
    </div>
  );
}

export default WaitingRoomPage;
