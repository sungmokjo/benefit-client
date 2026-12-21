import { useNavigate } from "react-router-dom";

function RegisterPage() {
  const navigate = useNavigate();

  return (
    <div className="p-4">
      <h1>회원가입</h1>

      {/* 닉네임 입력 + 중복확인 */}
      <div className="mb-2">
        <label>닉네임 (2~8글자)</label>
        <br />
        <input type="text" placeholder="닉네임을 입력하세요" />
        <button>중복확인</button>
      </div>

      {/* 이메일 입력 */}
      <div className="mb-2">
        <label>이메일 (@gsm.hs.kr)</label>
        <br />
        <input type="email" placeholder="이메일을 입력하세요" />
      </div>

      {/* 비밀번호 입력 */}
      <div className="mb-2">
        <label>비밀번호 (8~20글자, 특수문자 포함)</label>
        <br />
        <input type="password" placeholder="비밀번호를 입력하세요" />
      </div>

      {/* 가입하기: 다음 단계인 약관 동의 화면(/signup/terms)으로 이동 */}
      <button type="button" onClick={() => navigate("/signup/terms")}>가입하기</button>
    </div>
  );
}

export default RegisterPage;
