function AdminPage() {
  return (
    <div className="p-4">
      <h1>관리자 페이지</h1>

      {/* 금칙어 설정 */}
      <div className="mb-2">
        <h2>금칙어 설정</h2>
        <input type="text" placeholder="금칙어를 입력하세요" />
        <button>추가</button>

        <ul>
          {/* 금칙어 목록 (예시) */}
          <li>
            (금칙어 예시) <button>삭제</button>
          </li>
        </ul>
      </div>

      {/* 신고 접수 */}
      <div className="mb-2">
        <h2>신고 접수 목록</h2>
        <ul>
          {/* 신고 목록 (예시) */}
          <li>
            (신고된 유저 닉네임) - (신고 사유) <button>정지</button>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default AdminPage;
