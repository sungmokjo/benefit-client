// M08 계정 설정 (PRF-03) — 회원당 소셜 계정 1개(가입한 카카오 또는 네이버)라 연결·해제 없이 표시만 해요
import Icon from "../components/Icon.jsx";
import { PageHeader, Card, LoadView } from "../components/ui.jsx";
import { loadSignupAccount, useLoad } from "../api.js";
import { signupAccount } from "../mockData.js";

const SOCIAL_STYLE = {
  kakao: { className: "mp-social-kakao", mark: <Icon name="message" size={16} /> },
  naver: { className: "mp-social-naver", mark: "N" },
};

function AccountSection() {
  const account = useLoad(loadSignupAccount, signupAccount);
  const header = <PageHeader title="계정 설정" crumb="계정 설정" desc="로그인에 쓰는 소셜 계정을 확인해요." />;
  if (account.status !== "ready") {
    return (
      <>
        {header}
        <LoadView {...account} />
      </>
    );
  }

  const { provider, name, desc } = account.data;
  const style = SOCIAL_STYLE[provider];

  return (
    <>
      {header}

      <Card title="로그인 계정">
        <ul className="mp-list">
          <li className="mp-list-row">
            <span className={`mp-social ${style.className}`}>{style.mark}</span>
            <div className="mp-grow">
              <p className="mp-row-title">{name}로 가입됨</p>
              <p className="mp-row-sub">{desc}</p>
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
