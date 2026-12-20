import { useState } from 'react';
import { Link } from 'react-router-dom';
import './IncomeAnalysisPage.css';
import {
  MEDIAN_INCOME,
  MEDIAN_INCOME_HALF,
  YEARS,
  HOUSEHOLD_SIZES,
  GOV24_BRACKETS,
  INCOME_RANGES,
  SCHOLARSHIP_LEVELS,
  POLICIES,
} from './mockData.js';

// 진행 막대의 최대값(%). 피그마 시안의 눈금(30·50·60·100%) 위치에 맞춘 값입니다.
const BAR_MAX = 125;
const BAR_TICKS = [30, 50, 60, 100];

const won = (n) => Math.round(n).toLocaleString('ko-KR');
const pct = (n) => (Math.round(n * 10) / 10).toFixed(1);

function Icon({ name, size = 18 }) {
  const paths = {
    brand: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /><path d="m8 10.5 2 2 3.5-4" /></>,
    share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.6m-7.6 7 7.6 4.6" /></>,
    print: <><path d="M7 9V3h10v6" /><rect x="3" y="9" width="18" height="8" rx="2" /><path d="M7 14h10v7H7Z" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    home: <><path d="m3 10 9-7 9 7v10H3Z" /><path d="M9 20v-7h6v7" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-9h.01" /></>,
    calc: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h2m3 0h3M8 15h2m3 0h3M8 18h2m3 0h3" /></>,
    bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function ratioOf(income, year, size) {
  return (income / MEDIAN_INCOME[year][size - 1]) * 100;
}

function gov24Bracket(ratio) {
  const hit = GOV24_BRACKETS.find((b) => ratio <= b);
  return hit ? `${hit}% 이하` : `${GOV24_BRACKETS[GOV24_BRACKETS.length - 1]}% 초과`;
}

// 정책별 판정: 'ok'(충족) | 'check'(추가 정보 확인 필요) | 'no'(미충족)
function judge(policy, ratio, scholarshipLevel) {
  if (policy.type === 'scholarship') {
    if (!scholarshipLevel) return { mine: '미입력', status: 'check' };
    return { mine: `${scholarshipLevel}구간`, status: scholarshipLevel <= policy.limit ? 'ok' : 'no' };
  }
  const mine = `${pct(ratio)}%`;
  if (ratio > policy.limit) return { mine, status: 'no' };
  // 근로소득 입력란은 아직 없어서 항상 '확인 필요'로 둡니다.
  if (policy.needsEarnedIncome) return { mine: '근로소득 미입력', status: 'check' };
  return { mine, status: 'ok' };
}

const STATUS_LABEL = { ok: '충족', check: '추가 정보 확인 필요', no: '미충족' };

function Header() {
  const menus = [
    { label: '맞춤 혜택', to: '/benefits' },
    { label: '전체 정책' },
    { label: '소득 분석', to: '/income-analysis', active: true },
    { label: '신청 일정' },
    { label: '혜택 비교' },
    { label: '놓친 혜택' },
  ];
  return (
    <header className="ia-header">
      <div className="ia-utility">
        <div className="ia-wide ia-utility-inner">
          <p>공공데이터로 모은 복지·장학금 정보를 내 상황에 맞춰 안내해요</p>
          <div className="ia-account">
            <strong>이지원님</strong>
            <button type="button">로그아웃</button>
            <Link to="/mypage">마이페이지</Link>
            <button type="button">고객센터</button>
          </div>
        </div>
      </div>
      <div className="ia-wide ia-gnb">
        <Link to="/" className="ia-brand">
          <span><Icon name="brand" size={20} /></span>
          <div>
            혜택바로
            <small>맞춤형 복지·장학금 통합 안내</small>
          </div>
        </Link>
        <nav className="ia-menu" aria-label="주 메뉴">
          {menus.map((m) =>
            m.to ? (
              <Link key={m.label} to={m.to} className={m.active ? 'active' : ''} aria-current={m.active ? 'page' : undefined}>{m.label}</Link>
            ) : (
              <a key={m.label} href="#" onClick={(e) => e.preventDefault()}>{m.label}</a>
            ),
          )}
        </nav>
        <div className="ia-quick">
          <button type="button" className="ia-bell"><Icon name="bell" size={20} /><span>알림</span><i>3</i></button>
          <button type="button"><Icon name="search" size={20} /><span>검색</span></button>
          <button type="button"><Icon name="menu" size={20} /><span>전체메뉴</span></button>
        </div>
      </div>
    </header>
  );
}

const SATISFACTION = ['매우 만족', '만족', '보통', '불만족', '매우 불만족'];

function Feedback() {
  const [score, setScore] = useState('만족');
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    // TODO: 의견 저장 API가 생기면 연결
    setSent(true);
    setComment('');
  };
  return (
    <section className="ia-card ia-section ia-feedback">
      <form onSubmit={submit}>
        <div className="ia-feedback-head">
          <div>
            <h2>이 페이지에서 제공하는 정보에 만족하셨나요?</h2>
            <p className="ia-section-desc">보내 주신 의견은 서비스 개선에만 써요.</p>
          </div>
          <fieldset className="ia-radios">
            <legend className="ia-sr-only">만족도</legend>
            {SATISFACTION.map((v) => (
              <label key={v}>
                <input type="radio" name="satisfaction" value={v} checked={score === v} onChange={() => setScore(v)} />
                <span>{v}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="ia-feedback-row">
          <input value={comment} onChange={(e) => { setComment(e.target.value); setSent(false); }} placeholder="의견을 남겨 주세요 (선택)" aria-label="의견" maxLength={500} />
          <button type="submit" className="ia-btn-navy">평가하기</button>
        </div>
        <p className="ia-feedback-meta">
          {sent ? '의견이 접수됐어요. 고마워요!' : '정보 제공: 혜택바로 운영팀 · 최종 수정일 2026.12.19'}
        </p>
      </form>
    </section>
  );
}

function Footer() {
  const links = ['개인정보 처리방침', '이용약관', '접근성 정책', '데이터 출처 안내', '공지사항', '고객센터'];
  return (
    <footer className="ia-footer">
      <div className="ia-wide">
        <nav className="ia-footer-links" aria-label="정책 링크">
          {links.map((l, i) => (
            <a key={l} href="#" onClick={(e) => e.preventDefault()} className={i === 0 ? 'strong' : ''}>{l}</a>
          ))}
        </nav>
        <div className="ia-footer-brand">
          <span><Icon name="brand" size={16} /></span>
          <strong>혜택바로</strong>
          <small>학생 프로젝트 · 공공기관이 운영하는 누리집이 아니에요</small>
        </div>
        <div className="ia-footer-info">
          <p>고객센터 1:1 문의 (평일 09:00~18:00) · 답변은 알림함과 이메일로 드려요</p>
          <p>정책 정보 출처: 공공데이터포털 오픈API(행정안전부, 한국사회보장정보원, 한국고용정보원, 한국장학재단) · 기준중위소득: 보건복지부 고시</p>
          <p>신청 가능성은 입력한 정보로 계산한 참고 결과이며, 최종 지원 여부는 담당 기관 심사로 결정됩니다.</p>
          <p className="ia-copy">© 2026 혜택바로</p>
        </div>
      </div>
    </footer>
  );
}

function IncomeAnalysisPage() {
  // 입력 중인 값 (왼쪽 '내 정보' 카드)
  const [size, setSize] = useState(4);
  const [mode, setMode] = useState('direct'); // 'direct' | 'range'
  const [incomeText, setIncomeText] = useState('3,200,000');
  const [rangeIndex, setRangeIndex] = useState(3);
  const [year, setYear] = useState(2027);
  const [scholarshipLevel, setScholarshipLevel] = useState(0);

  const draftIncome =
    mode === 'direct'
      ? Number(incomeText.replace(/[^\d]/g, '')) || 0
      : (INCOME_RANGES[rangeIndex].min + INCOME_RANGES[rangeIndex].max) / 2;

  // '다시 계산'을 눌렀을 때 반영되는 값
  const [applied, setApplied] = useState({ size: 4, income: 3200000, year: 2027 });

  const recalc = (e) => {
    e.preventDefault();
    setApplied({ size, income: draftIncome, year });
  };

  const median = MEDIAN_INCOME[applied.year][applied.size - 1];
  const ratio = ratioOf(applied.income, applied.year, applied.size);
  const otherYear = YEARS.find((y) => y !== applied.year);
  const otherRatio = ratioOf(applied.income, otherYear, applied.size);
  const barWidth = Math.min(ratio, BAR_MAX) / BAR_MAX * 100;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: '소득 분석', url });
      else await navigator.clipboard.writeText(url);
    } catch {
      // 사용자가 공유를 취소한 경우 등은 무시
    }
  };

  const onIncomeChange = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 10);
    setIncomeText(digits ? Number(digits).toLocaleString('ko-KR') : '');
  };

  return (
    <div className="income-page">
      <Header />

      <main className="ia-wide ia-main">
        <nav className="ia-breadcrumb" aria-label="현재 위치">
          <Link to="/" aria-label="홈"><Icon name="home" size={14} /></Link>
          <span>›</span>
          <span>소득 분석</span>
        </nav>
        <div className="ia-title-row">
          <div>
            <h1 className="ia-title">소득 분석</h1>
            <p className="ia-subtitle">기준중위소득 대비 내 소득 위치와 정책별 소득 기준을 비교해요</p>
          </div>
          <div className="ia-tools">
            <button type="button" aria-label="공유하기" onClick={share}><Icon name="share" size={18} /></button>
            <button type="button" aria-label="인쇄하기" onClick={() => window.print()}><Icon name="print" size={18} /></button>
          </div>
        </div>

        <div className="ia-top">
          {/* 내 정보 입력 */}
          <form className="ia-card ia-form" onSubmit={recalc}>
            <h2 className="ia-card-title">내 정보</h2>

            <fieldset>
              <legend>가구원 수</legend>
              <div className="ia-sizes">
                {HOUSEHOLD_SIZES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={size === n ? 'selected' : ''}
                    aria-pressed={size === n}
                    onClick={() => setSize(n)}
                  >
                    {n}명
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>가구 월소득 (세전)</legend>
              <div className="ia-segment">
                <button type="button" className={mode === 'direct' ? 'on' : ''} aria-pressed={mode === 'direct'} onClick={() => setMode('direct')}>직접 입력</button>
                <button type="button" className={mode === 'range' ? 'on' : ''} aria-pressed={mode === 'range'} onClick={() => setMode('range')}>구간 선택</button>
              </div>
              {mode === 'direct' ? (
                <label className="ia-input">
                  <input inputMode="numeric" value={incomeText} onChange={onIncomeChange} aria-label="가구 월소득" />
                  <span>원</span>
                </label>
              ) : (
                <label className="ia-input">
                  <select value={rangeIndex} onChange={(e) => setRangeIndex(Number(e.target.value))} aria-label="가구 월소득 구간">
                    {INCOME_RANGES.map((r, i) => (
                      <option key={r.label} value={i}>{r.label}</option>
                    ))}
                  </select>
                </label>
              )}
              <p className="ia-hint">
                <Icon name="info" size={14} />
                {mode === 'direct'
                  ? '가구원 전체의 월평균 소득을 합쳐서 입력해요.'
                  : '선택한 구간의 가운데 값으로 계산해요.'}
              </p>
            </fieldset>

            <fieldset>
              <legend>기준 연도</legend>
              <div className="ia-segment">
                {YEARS.map((y) => (
                  <button key={y} type="button" className={year === y ? 'on' : ''} aria-pressed={year === y} onClick={() => setYear(y)}>{y}년</button>
                ))}
              </div>
            </fieldset>

            <button type="submit" className="ia-btn-primary">
              <Icon name="calc" size={18} />
              다시 계산
            </button>
          </form>

          {/* 결과 */}
          <section className="ia-card ia-result" aria-live="polite">
            <div className="ia-result-head">
              <span>기준중위소득 대비</span>
              <em className="ia-chip">{applied.year}년 기준</em>
            </div>
            <div className="ia-result-main">
              <strong className="ia-ratio">{pct(ratio)}%</strong>
              <div>
                <p className="ia-ratio-desc">{applied.size}인 가구 기준중위소득 {won(median)}원</p>
                <p className="ia-ratio-formula">월 {won(applied.income)}원 ÷ {won(median)}원 × 100</p>
              </div>
            </div>

            <div className="ia-bar" role="img" aria-label={`기준중위소득의 ${pct(ratio)}%`}>
              <div className="ia-bar-fill" style={{ width: `${barWidth}%` }} />
              <div className="ia-bar-marker" style={{ left: `${barWidth}%` }} />
            </div>
            <div className="ia-ticks">
              {BAR_TICKS.map((t) => (
                <span key={t} style={{ left: `${(t / BAR_MAX) * 100}%` }}>{t}%</span>
              ))}
            </div>

            <dl className="ia-rows">
              <div>
                <dt>{otherYear}년 기준으로는</dt>
                <dd>{pct(otherRatio)}% (기준 {won(MEDIAN_INCOME[otherYear][applied.size - 1])}원)</dd>
              </div>
              <div>
                <dt>정부24 중위소득 구간</dt>
                <dd>{gov24Bracket(ratio)}</dd>
              </div>
              <div>
                <dt>학자금 지원구간</dt>
                <dd>
                  {scholarshipLevel ? `${scholarshipLevel}구간 (직접 입력)` : '재단이 산정해요. 통지받은 구간을 입력하면 더 정확해요'}
                  <select className="ia-level" value={scholarshipLevel} onChange={(e) => setScholarshipLevel(Number(e.target.value))} aria-label="통지받은 학자금 지원구간">
                    <option value={0}>구간 입력</option>
                    {SCHOLARSHIP_LEVELS.map((l) => (
                      <option key={l} value={l}>{l}구간</option>
                    ))}
                  </select>
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* 기준중위소득 표 */}
        <section className="ia-card ia-section">
          <h2 className="ia-section-title">{applied.year}년 기준중위소득</h2>
          <p className="ia-section-desc">보건복지부 고시 · 월 기준(원)</p>
          <div className="ia-table-wrap">
            <table className="ia-table">
              <thead>
                <tr>
                  <th scope="col">가구원 수</th>
                  {HOUSEHOLD_SIZES.map((n) => (
                    <th key={n} scope="col" className={n === applied.size ? 'mine' : ''}>{n}인</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[100, 50].map((rate) => (
                  <tr key={rate}>
                    <th scope="row">{rate}%</th>
                    {MEDIAN_INCOME[applied.year].map((v, i) => (
                      <td key={i} className={i + 1 === applied.size ? 'mine' : ''}>{won(rate === 50 && MEDIAN_INCOME_HALF[applied.year] ? MEDIAN_INCOME_HALF[applied.year][i] : (v * rate) / 100)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 정책별 소득 기준 비교 */}
        <section className="ia-card ia-section">
          <h2 className="ia-section-title">정책별 소득 기준 비교</h2>
          <p className="ia-section-desc">정책마다 보는 소득 기준이 달라요</p>
          <div className="ia-table-wrap">
            <table className="ia-table ia-policy-table">
              <thead>
                <tr>
                  <th scope="col">정책</th>
                  <th scope="col">소득 기준 유형</th>
                  <th scope="col">기준</th>
                  <th scope="col">내 값</th>
                  <th scope="col">결과</th>
                </tr>
              </thead>
              <tbody>
                {POLICIES.map((p) => {
                  const r = judge(p, ratio, scholarshipLevel);
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.typeLabel}</td>
                      <td>{p.criteria}</td>
                      <td>{r.mine}</td>
                      <td>
                        <span className={`ia-badge ${r.status}`}>{STATUS_LABEL[r.status]}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        <Feedback />
      </main>

      <Footer />
    </div>
  );
}

export default IncomeAnalysisPage;
