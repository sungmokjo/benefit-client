function MyPage() {
  return (
    <div className="p-4">
      <h1>프로필 확인</h1>

      {/* 프로필 정보 영역 */}
      <div className="mb-2">
        <p>닉네임: (닉네임 표시 영역)</p>
        <button>닉네임 변경</button>
        <button>프로필 사진 변경</button>
      </div>

      {/* 순위 / 승률 표시 */}
      <div className="mb-2">
        <h2>순위</h2>
        <p>(미니게임 순위 표시 영역)</p>

        <h2>승률</h2>
        <p>(토론 + 미니게임 통합 승률 표시 영역)</p>
      </div>

      {/* AI 활동 분석 */}
      <div className="mb-2">
        <h2>AI 활동 분석</h2>
        <textarea
          readOnly
          rows={5}
          cols={40}
          placeholder="AI가 분석한 활동 내용이 여기에 표시됩니다."
        ></textarea>
      </div>
    </div>
  );
}

export default MyPage;
