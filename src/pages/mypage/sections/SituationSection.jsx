// M02 내 상황 정보 (PRF-01: 확인·수정 후 영향받는 정책만 재판정)
import Icon from "../components/Icon.jsx";
import { PageHeader, Card } from "../components/ui.jsx";
import { situation } from "../mockData.js";

// TODO(API) 조회: API-018 GET /api/v1/me/profile
// TODO(API) 수정 버튼 → 상황 입력 화면(S03) 해당 단계로 이동 → 저장: API-019 PATCH /api/v1/me/profile (바뀐 필드만, 영향받는 정책 재판정)
// '모름' / '응답 안 함' 은 서버 값 UNKNOWN / DECLINED, 금액은 AmountAnswer { mode: AMOUNT|RANGE|UNKNOWN|DECLINED }
function SituationSection() {
  return (
    <>
      <PageHeader
        title="내 상황 정보"
        crumb="내 상황 정보"
        desc="판정에 쓰는 정보예요. 바뀐 상황이 있으면 수정해 주세요."
        action={
          <button type="button" className="mp-btn mp-btn-outline">
            <Icon name="rotate" size={15} />
            처음부터 다시 입력
          </button>
        }
      />

      <div className="mp-notice mp-notice-gray mp-notice-wide">
        <Icon name="info" size={18} />
        <div>
          <p className="mp-notice-title">정보를 바꾸면 영향을 받는 정책만 다시 판정해요</p>
          <p className="mp-notice-desc">마지막 판정 2026.12.18 21:04 · 바뀐 결과는 마이페이지 홈과 알림으로 알려드려요.</p>
        </div>
      </div>

      <div className="mp-grid-2">
        {situation.map((s) => (
          <Card
            key={s.step}
            title={
              <>
                {s.title} <span className="mp-step">{s.step}단계</span>
              </>
            }
            extra={
              <button type="button" className="mp-btn mp-btn-outline mp-btn-sm">
                <Icon name="pencil" size={13} />
                수정
              </button>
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
