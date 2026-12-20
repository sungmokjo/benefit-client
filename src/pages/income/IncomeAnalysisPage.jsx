import { useState } from 'react';
import { Link } from 'react-router-dom';
import './IncomeAnalysisPage.css';
import {
  MEDIAN_INCOME,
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
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    home: <><path d="m3 10 9-7 9 7v10H3Z" /><path d="M9 20v-7h6v7" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-9h.01" /></>,
    calc: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h2m3 0h3M8 15h2m3 0h3M8 18h2m3 0h3" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4m0 3h.01" /></>,
    x: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></>,
    headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /></>,
    heart: <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />,
    bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-5 3-8 8-8s8 3 8 8" /></>,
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

const STATUS_LABEL = {
  ok: { text: '충족', icon: 'check' },
  check: { text: '추가 정보 확인 필요', icon: 'help' },
  no: { text: '미충족', icon: 'x' },
};

function Header() {
  const audiences = ['혜택나침반', '대학생', '취업준비생', '사회초년생', '신혼부부', '중장년'];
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
      <div className="ia-notice">
        <span>2027학년도 1학기 국가장학금 1차 신청 중</span>
        <strong>· 2027.1.7(목) 18:00까지 ›</strong>
      </div>
      <div className="ia-audience">
        <div className="ia-wide ia-audience-inner">
          <div>
            {audiences.map((a, i) => (
              <button key={a} type="button" className={i === 0 ? 'chosen' : ''}>{a}</button>
            ))}
          </div>
          <div className="ia-account">
            <button type="button">마이페이지</button>
            <button type="button">로그아웃</button>
            <button type="button">고객센터</button>
          </div>
        </div>
      </div>
      <div className="ia-wide ia-search-row">
        <Link to="/" className="ia-brand">
          <span><Icon name="compass" size={20} /></span>
          <div>
            혜택나침반
            <small>맞춤형 복지·장학금 통합 플랫폼</small>
          </div>
        </Link>
        <form className="ia-search" onSubmit={(e) => e.preventDefault()}>
          <button type="button" className="ia-search-scope">통합검색 ⌄</button>
          <input aria-label="통합검색" placeholder="어떤 혜택을 찾으세요? 예: 국가장학금, 청년 월세" />
          <button type="submit" className="ia-search-btn" aria-label="검색"><Icon name="search" size={18} /></button>
        </form>
        <div className="ia-quick">
          <button type="button"><Icon name="heart" size={20} /><span>관심</span></button>
          <button type="button" className="ia-bell"><Icon name="bell" size={20} /><span>알림</span><i>3</i></button>
          <button type="button" className="ia-avatar" aria-label="내 정보"><Icon name="user" size={18} /></button>
        </div>
      </div>
      <nav className="ia-wide ia-menu">
        <button type="button" className="ia-menu-all" aria-label="전체 메뉴"><Icon name="menu" size={20} /></button>
        {menus.map((m) =>
          m.to ? (
            <Link key={m.label} to={m.to} className={m.active ? 'active' : ''} aria-current={m.active ? 'page' : undefined}>{m.label}</Link>
          ) : (
            <a key={m.label} href="#" onClick={(e) => e.preventDefault()}>{m.label}</a>
          ),
        )}
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="ia-footer">
      <div className="ia-wide ia-footer-cs">
        <div>
          <Icon name="headset" size={20} />
          <strong>고객센터</strong>
          <span>1:1 문의 · 평일 09:00~18:00</span>
        </div>
        <div>
          <button type="button" className="ia-btn-line">자주 묻는 질문</button>
          <button type="button" className="ia-btn-dark">1:1 문의하기 ›</button>
        </div>
      </div>
      <div className="ia-wide ia-footer-links">
        <a href="#" onClick={(e) => e.preventDefault()}>이용약관</a>
        <a href="#" onClick={(e) => e.preventDefault()}><strong>개인정보 처리방침</strong></a>
        <a href="#" onClick={(e) => e.preventDefault()}>접근성 정책</a>
        <a href="#" onClick={(e) => e.preventDefault()}>데이터 출처 안내</a>
        <a href="#" onClick={(e) => e.preventDefault()}>공지사항</a>
      </div>
      <p className="ia-wide ia-footer-note">
        혜택나침반은 공공데이터를 바탕으로 정보를 안내하며, 최종 자격과 신청은 각 기관 공고를 확인해 주세요.
      </p>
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
        <h1 className="ia-title">소득 분석</h1>
        <p className="ia-subtitle">기준중위소득 대비 내 소득 위치와 정책별 소득 기준을 비교해요</p>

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

            <div className="ia-stats">
              <div className="ia-stat">
                <span>{otherYear}년 기준</span>
                <strong>{pct(otherRatio)}%</strong>
                <small>기준 {won(MEDIAN_INCOME[otherYear][applied.size - 1])}원</small>
              </div>
              <div className="ia-stat">
                <span>정부24 중위소득 구간</span>
                <strong>{gov24Bracket(ratio)}</strong>
                <small>지원조건 코드 기준</small>
              </div>
              <div className="ia-stat">
                <span>학자금 지원구간</span>
                <strong>{scholarshipLevel ? `${scholarshipLevel}구간` : '재단 산정'}</strong>
                <label className="ia-stat-select">
                  <select value={scholarshipLevel} onChange={(e) => setScholarshipLevel(Number(e.target.value))} aria-label="통지받은 학자금 지원구간">
                    <option value={0}>통지받은 구간을 입력하세요</option>
                    {SCHOLARSHIP_LEVELS.map((l) => (
                      <option key={l} value={l}>{l}구간</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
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
                      <td key={i} className={i + 1 === applied.size ? 'mine' : ''}>{won(Math.floor((v * rate) / 100))}</td>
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
                  const s = STATUS_LABEL[r.status];
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.typeLabel}</td>
                      <td>{p.criteria}</td>
                      <td>{r.mine}</td>
                      <td>
                        <span className={`ia-badge ${r.status}`}>
                          <Icon name={s.icon} size={14} />
                          {s.text}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default IncomeAnalysisPage;
