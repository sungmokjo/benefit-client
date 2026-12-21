function LoginPage() {
  return (
    <div className="p-4">
      <h1>로그인</h1>

      {/* 이메일 입력 */}
      <div className="mb-2">
        <label>이메일</label>
        <br />
        <input type="email" placeholder="이메일을 입력하세요" />
      </div>

      {/* 비밀번호 입력 */}
      <div className="mb-2">
        <label>비밀번호</label>
        <br />
        <input type="password" placeholder="비밀번호를 입력하세요" />
      </div>

      <button>로그인</button>
      <button>비밀번호 찾기</button>
    </div>
  );
}

export default LoginPage;
