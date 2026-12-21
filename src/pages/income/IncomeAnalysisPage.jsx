import { useEffect, useState } from 'react';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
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

// 피그마 U13에 쓰인 아이콘 (info, calculator)
function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
    </svg>
  );
}

function CalculatorIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="16" height="20" x="4" y="2" rx="2" /><path d="M8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01" />
    </svg>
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

  const range = INCOME_RANGES[rangeIndex];
  const openRange = range.max == null;
  // 직접 입력이 비어 있으면 0원으로 계산하지 않고 계산 버튼을 막습니다.
  const incomeMissing = mode === 'direct' && incomeText === '';
  const draftIncome =
    mode === 'direct'
      ? Number(incomeText.replace(/[^\d]/g, ''))
      : openRange ? range.min : (range.min + range.max) / 2;

  // '다시 계산'을 눌렀을 때 반영되는 값
  const [applied, setApplied] = useState({ size: 4, income: 3200000, year: 2027 });

  const recalc = (e) => {
    e.preventDefault();
    if (incomeMissing) return;
    setApplied({ size, income: draftIncome, year });
  };

  const median = MEDIAN_INCOME[applied.year][applied.size - 1];
  const ratio = ratioOf(applied.income, applied.year, applied.size);
  const otherYear = YEARS.find((y) => y !== applied.year);
  const otherRatio = ratioOf(applied.income, otherYear, applied.size);
  const barWidth = Math.min(ratio, BAR_MAX) / BAR_MAX * 100;

  // 공유 버튼 결과 안내 (잠깐 보였다가 사라짐)
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const onIncomeChange = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 10);
    setIncomeText(digits ? Number(digits).toLocaleString('ko-KR') : '');
  };

  return (
    <SiteLayout>
      <div className="sl-wrap income-page">
        <Breadcrumb items={[['소득 분석']]} />
        <div className="ia-title-row">
          <div>
            <h1 className="ia-title">소득 분석</h1>
            <p className="ia-subtitle">기준중위소득 대비 내 소득 위치와 정책별 소득 기준을 비교해요</p>
          </div>
          <PageTools onShare={setToast} />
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
                  <input inputMode="numeric" value={incomeText} onChange={onIncomeChange} aria-label="가구 월소득" aria-invalid={incomeMissing} aria-describedby="ia-income-msg" />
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
              {incomeMissing ? (
                <p className="ia-hint ia-hint-error" id="ia-income-msg" role="alert">
                  <InfoIcon />
                  월소득을 입력해 주세요. 소득이 없으면 0을 입력해요.
                </p>
              ) : (
                <p className="ia-hint" id="ia-income-msg">
                  <InfoIcon />
                  {mode === 'direct'
                    ? '가구원 전체의 월평균 소득을 합쳐서 입력해요.'
                    : openRange
                      ? `상한이 없는 구간이라 ${won(range.min)}원으로 계산해요. 정확히 보려면 직접 입력을 이용하세요.`
                      : '선택한 구간의 가운데 값으로 계산해요.'}
                </p>
              )}
            </fieldset>

            <fieldset>
              <legend>기준 연도</legend>
              <div className="ia-segment">
                {YEARS.map((y) => (
                  <button key={y} type="button" className={year === y ? 'on' : ''} aria-pressed={year === y} onClick={() => setYear(y)}>{y}년</button>
                ))}
              </div>
            </fieldset>

            <button type="submit" className="ia-btn-primary" disabled={incomeMissing}>
              <CalculatorIcon />
              다시 계산
            </button>
          </form>

          {/* 결과 */}
          <section className="ia-card ia-result" aria-live="polite">
            <div className="ia-result-head">
              <span>기준중위소득 대비</span>
              <span className="ia-basis">{applied.year}년 기준</span>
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
          <div className="ia-section-head">
            <h2 className="ia-section-title">{applied.year}년 기준중위소득</h2>
            <p className="ia-section-desc">보건복지부 고시 · 월 기준(원)</p>
          </div>
          <div className="ia-table-wrap">
            <table className="ia-table">
              <thead>
                <tr>
                  <th scope="col">가구원 수</th>
                  {HOUSEHOLD_SIZES.map((n) => (
                    <th key={n} scope="col">{n}인</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[100, 50].map((rate) => (
                  <tr key={rate}>
                    <th scope="row">{rate}%</th>
                    {MEDIAN_INCOME[applied.year].map((v, i) => (
                      <td key={i}>{won(rate === 50 && MEDIAN_INCOME_HALF[applied.year] ? MEDIAN_INCOME_HALF[applied.year][i] : (v * rate) / 100)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 정책별 소득 기준 비교 */}
        <section className="ia-card ia-section">
          <div className="ia-section-head">
            <h2 className="ia-section-title">정책별 소득 기준 비교</h2>
            <p className="ia-section-desc">정책마다 보는 소득 기준이 달라요</p>
          </div>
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
        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}

export default IncomeAnalysisPage;
