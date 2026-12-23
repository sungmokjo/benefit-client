import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import Icon, { NaverMark } from '../../components/common/Icon.jsx';
import { api } from '../../api/memberApi.js';
import { nextPath, pendingSignup } from '../../auth/oauth.js';
import { signIn } from '../../auth/session.js';
import { TextField, BirthField } from './AuthParts.jsx';
import { providers, isNickname, isEmail, ageFrom, MIN_AGE } from './authUtils.js';

// Figma "U05 소셜 가입 — 추가 정보"
// 소셜 계정으로 처음 들어온 사람에게 닉네임과 생년월만 더 받습니다.
// 소셜 계정에서 이메일을 받지 못했을 때만 이메일도 물어봐요.

const marks = {
  kakao: <Icon name="kakao" size={20} />,
  naver: <NaverMark size={14} />,
};

export default function SocialSignupPage() {
  const navigate = useNavigate();
  const [signup] = useState(() => pendingSignup.load());

  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState(null);

  // 로그인 창을 거치지 않고 주소로 바로 들어오면 가입할 계정을 몰라서 회원가입 화면으로 보내요.
  if (!signup) return <Navigate to="/register" replace />;

  const provider = providers[signup.provider];
  const age = ageFrom(year, month);
  const tooYoung = age !== null && age < MIN_AGE;
  const nickOk = isNickname(nickname);
  const emailOk = !email.trim() || isEmail(email);
  const valid = nickOk && emailOk && year && month && !tooYoung;

  const nickError = tried && !nickOk ? '닉네임은 2~10자로 입력해 주세요.' : '';
  const emailError = tried && !emailOk ? '이메일 주소를 다시 확인해 주세요.' : '';
  const birthError = tooYoung
    ? `만 ${MIN_AGE}세 미만은 법정대리인 동의가 필요해 지금은 가입할 수 없어요.`
    : tried && (!year || !month) ? '생년월을 선택해 주세요.' : '';

  async function submit(event) {
    event.preventDefault();
    setTried(true);
    if (!valid || sending) return;
    setSending(true);
    setFailure(null);
    try {
      const { data } = await api.auth('/auth/social/signup', {
        signupToken: signup.signupToken,
        birthYearMonth: `${year}-${String(month).padStart(2, '0')}`,
        ...(email.trim() && { email: email.trim() }),
      });
      await signIn(data.accessToken, nickname.trim());
      navigate(nextPath({ ...data, from: signup.from }), { replace: true });
      pendingSignup.clear();
    } catch (error) {
      setFailure(error);
      setSending(false);
    }
  }

  return (
    <FlowLayout>
      <div className="sl-wrap au">
        <form className="au-card au-card-wide" onSubmit={submit} noValidate aria-labelledby="social-title">
          <div className="au-provider">
            <span className={`au-circle au-${signup.provider}`}>{marks[signup.provider]}</span>
            <b>{provider.label} 계정으로 가입 중</b>
          </div>

          <h1 id="social-title">가입을 마무리해 주세요</h1>
          <p className="au-sub">혜택 판정에 필요한 정보 한 가지만 더 받을게요.</p>

          <div className="au-form">
            <TextField label="닉네임" required value={nickname} onChange={setNickname} maxLength={10}
              autoComplete="nickname" placeholder="2~10자"
              status={nickError ? 'error' : ''}
              message={nickError || '화면에 표시되는 이름이에요. 2~10자'}
              trailing={nickOk ? <Icon name="checkCircle" size={22} className="au-check-mark" /> : null} />

            {signup.emailProvided === false && (
              <TextField label="이메일 (선택)" type="email" value={email} onChange={setEmail} maxLength={320}
                autoComplete="email" placeholder="name@example.com"
                status={emailError ? 'error' : ''}
                message={emailError || '계정 설정에 표시되는 주소예요. 비워 두어도 가입할 수 있어요.'} />
            )}

            <BirthField year={year} month={month} onYear={setYear} onMonth={setMonth}
              error={birthError} hint="생년월은 만 나이 계산에만 써요." />

            {failure && (
              <p className="au-fail" role="alert">
                {failure.message}
                {failure.status === 401 && <> <Link to="/register">회원가입부터 다시 하기</Link></>}
              </p>
            )}
            <button type="submit" className="au-btn au-btn-primary" aria-disabled={!valid || sending}>
              {sending ? '가입하는 중…' : '다음'}
            </button>
          </div>
        </form>
      </div>
    </FlowLayout>
  );
}
