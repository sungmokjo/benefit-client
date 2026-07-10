function DebateRoomPage() {
  return (
    <div className="p-4">
      <h1>토론 진행</h1>

      {/* 찬성/반대 선택 */}
      <div className="mb-2">
        <p>찬성/반대 선착순 선택 (절반 이상 선택 시 나머지는 자동 반대)</p>
        <button>찬성 선택</button>
        <button>반대 선택</button>
      </div>

      {/* 채팅창 레이아웃 */}
      <div className="mb-2">
        <h2>채팅</h2>
        <div
          style={{
            border: "1px solid black",
            height: "300px",
            overflowY: "scroll",
          }}
        >
          {/* 채팅 메시지들이 여기에 표시됨 */}
          <p>(채팅 메시지 표시 영역)</p>
        </div>
        <input type="text" placeholder="메시지를 입력하세요" />
        <button>전송</button>
      </div>

      {/* 이의있음 버튼 */}
      <div className="mb-2">
        <button>이의있음!</button>
      </div>

      {/* 아이템 버튼들 */}
      <div className="mb-2">
        <h2>아이템</h2>
        <button>나대지마</button>
        <button>꿇어라</button>
        <button>조용</button>
      </div>

      {/* AI 승패 결과 */}
      <div className="mb-2">
        <h2>AI 승패 결과</h2>
        <p>(AI 판정 결과가 여기에 표시됩니다)</p>
      </div>
    </div>
  );
}

export default DebateRoomPage;
