import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import Icon, { NaverMark } from '../../components/common/Icon.jsx';
import { login, saveMember } from '../../auth/session.js';
import { TextField, BirthField } from './AuthParts.jsx';
import { providers, isNickname, ageFrom, MIN_AGE } from './authUtils.js';

// Figma "U05 소셜 가입 — 추가 정보"
// 소셜 계정으로 처음 들어온 사람에게 닉네임과 생년월만 더 받습니다.
// 소셜 로그인(OAuth) 연동 전이라 provider와 이메일은 예시 값이에요.

const marks = {
  kakao: <Icon name="kakao" size={16} />,
  naver: <NaverMark size={12} />,
};

export default function SocialSignupPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const key = providers[params.get('provider')] ? params.get('provider') : 'kakao';
  const provider = providers[key];

  const [nickname, setNickname] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [tried, setTried] = useState(false);

  const age = ageFrom(year, month);
  const tooYoung = age !== null && age < MIN_AGE;
  const nickOk = isNickname(nickname);
  const valid = nickOk && year && month && !tooYoung;

  const nickError = tried && !nickOk ? '닉네임은 2~10자로 입력해 주세요.' : '';
  const birthError = tooYoung
    ? `만 ${MIN_AGE}세 미만은 법정대리인 동의가 필요해 지금은 가입할 수 없어요.`
    : tried && (!year || !month) ? '생년월을 선택해 주세요.' : '';

  function submit(event) {
    event.preventDefault();
    setTried(true);
    if (!valid) return;
    // 소셜 가입 API가 생기면 여기서 { provider, nickname, birthYear, birthMonth }를 보냅니다.
    const user = { email: provider.email, name: nickname.trim(), provider: key };
    saveMember(user);
    login(user);
    navigate('/signup/terms');
  }

  return (
    <FlowLayout>
      <div className="sl-wrap au">
        <form className="au-card au-card-wide" onSubmit={submit} noValidate aria-labelledby="social-title">
          <div className="au-provider">
            <span className={`au-circle au-${key}`}>{marks[key]}</span>
            <span>
              <b>{provider.label} 계정으로 가입 중</b>
              <small>{provider.email}</small>
            </span>
          </div>

          <h1 id="social-title">가입을 마무리해 주세요</h1>
          <p className="au-sub">혜택 판정에 필요한 정보 한 가지만 더 받을게요.</p>

          <div className="au-form">
            <TextField label="닉네임" required value={nickname} onChange={setNickname} maxLength={10}
              autoComplete="nickname" placeholder="2~10자"
              status={nickError ? 'error' : ''}
              message={nickError || '화면에 표시되는 이름이에요. 2~10자'}
              trailing={nickOk ? <Icon name="checkCircle" size={18} className="au-check-mark" /> : null} />

            <BirthField year={year} month={month} onYear={setYear} onMonth={setMonth}
              error={birthError} hint="생년월은 만 나이 계산에만 써요." />

            <button type="submit" className="au-btn au-btn-primary" aria-disabled={!valid}>다음</button>
          </div>
        </form>
      </div>
    </FlowLayout>
  );
}
