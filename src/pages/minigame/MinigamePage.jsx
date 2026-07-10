function MiniGamePage() {
  return (
    <div className="p-4">
      <h1>미니게임 선택</h1>

      {/* 게임 목록 (버튼 형태) */}
      <div className="mb-2">
        <button>끝말잇기</button>
        <button>타이밍 게임</button>
        <button>숫자 야구</button>
        <button>가위바위보</button>
        <button>주사위</button>
      </div>

      {/* 게임 진행 영역 (선택 후 표시될 영역) */}
      <div className="mb-2">
        <p>(선택한 게임 진행 화면 영역)</p>
      </div>
    </div>
  );
}

export default MiniGamePage;
