// M08 계정 설정 (PRF-03) — 회원당 소셜 계정 1개(가입한 카카오 또는 네이버)라 연결·해제 없이 표시만 해요
import Icon from "../components/Icon.jsx";
import { PageHeader, Card } from "../components/ui.jsx";
import { signupAccount } from "../mockData.js";

const SOCIAL_STYLE = {
  kakao: { className: "mp-social-kakao", mark: <Icon name="message" size={16} /> },
  naver: { className: "mp-social-naver", mark: "N" },
};

// TODO(API) 계정 정보: API-112 GET /api/v1/me/account
//   { userId, provider: KAKAO|NAVER, email, name, role, createdAt } → provider 소문자로 SOCIAL_STYLE에 연결
//   소셜 계정 연결·해제 API는 없음 (회원당 소셜 계정 1개)
function AccountSection() {
  const style = SOCIAL_STYLE[signupAccount.provider];

  return (
    <>
      <PageHeader title="계정 설정" crumb="계정 설정" desc="로그인에 쓰는 소셜 계정을 확인해요." />

      <Card title="로그인 계정">
        <ul className="mp-list">
          <li className="mp-list-row">
            <span className={`mp-social ${style.className}`}>{style.mark}</span>
            <div className="mp-grow">
              <p className="mp-row-title">{signupAccount.name}로 가입됨</p>
              <p className="mp-row-sub">{signupAccount.desc}</p>
            </div>
          </li>
        </ul>
        <p className="mp-footnote mp-footnote-in">
          <Icon name="info" size={14} />
          가입한 소셜 계정으로만 로그인할 수 있어요.
        </p>
      </Card>
    </>
  );
}

export default AccountSection;
