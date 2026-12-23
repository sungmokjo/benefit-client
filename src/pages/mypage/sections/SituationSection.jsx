// M02 내 상황 정보 (PRF-01: 확인·수정 후 영향받는 정책만 재판정)
import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { PageHeader, Card, LoadView } from "../components/ui.jsx";
import { USE_API, loadSituation, useLoad } from "../api.js";
import { situation as mockSteps } from "../mockData.js";

const MOCK_SITUATION = { steps: mockSteps, judgedAt: "2026.12.18 21:04" };

// 수정은 상황 입력 화면에서 해요. 저장된 답을 불러와 고치고, 마지막 단계의 '결과 보기'까지 마치면 다시 판정해요
// '모름' / '응답 안 함' 은 서버 값 UNKNOWN / DECLINED, 금액은 AmountAnswer { mode: AMOUNT|RANGE|UNKNOWN|DECLINED }
function SituationSection() {
  const situation = useLoad(loadSituation, MOCK_SITUATION);
  const header = (
    <PageHeader
      title="내 상황 정보"
      crumb="내 상황 정보"
      desc="판정에 쓰는 정보예요. 바뀐 상황이 있으면 수정해 주세요."
      action={
        <Link to="/situation" className="mp-btn mp-btn-outline">
          <Icon name="rotate" size={15} />
          처음 단계부터 수정
        </Link>
      }
    />
  );
  if (situation.status !== "ready") {
    return (
      <>
        {header}
        <LoadView {...situation} />
      </>
    );
  }
  const { steps, judgedAt } = situation.data;

  return (
    <>
      {header}

      <div className="mp-notice mp-notice-gray mp-notice-wide">
        <Icon name="info" size={18} />
        <div>
          <p className="mp-notice-title">정보를 바꾸면 영향을 받는 정책만 다시 판정해요</p>
          <p className="mp-notice-desc">{judgedAt && `마지막 판정 ${judgedAt} · `}수정한 뒤 마지막 단계에서 ‘결과 보기’를 눌러야 다시 판정해요.</p>
        </div>
      </div>

      <div className="mp-grid-2">
        {steps.map((s) => (
          <Card
            key={s.step}
            title={
              <>
                {s.title} <span className="mp-step">{s.step}단계</span>
              </>
            }
            extra={
              <Link
                // 예시 데이터는 저장된 답이 없어서 중간 단계로 바로 갈 수 없어요
                to={USE_API ? `/situation?step=${s.step}` : "/situation"}
                className="mp-btn mp-btn-outline mp-btn-sm"
                aria-label={`${s.title} 수정`}
              >
                <Icon name="pencil" size={13} />
                수정
              </Link>
            }
          >
            <dl className="mp-kv">
              {s.rows.map(([k, v, unknown]) => (
                <div key={k} className="mp-kv-row">
                  <dt>{k}</dt>
                  <dd className={unknown ? "is-unknown" : ""}>{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        ))}
      </div>

      <p className="mp-footnote">
        <Icon name="shield" size={15} />
        소득·재산 정보는 암호화해 저장하고, 운영자도 볼 수 없어요.
      </p>
    </>
  );
}

export default SituationSection;
