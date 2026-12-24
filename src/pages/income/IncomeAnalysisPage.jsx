import { useEffect, useRef, useState } from 'react';
import { useUser } from '../../auth/session.js';
import { readAmount, withCommas } from '../../components/common/amountInput.js';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import './IncomeAnalysisPage.css';
import { STATUS_LABEL, calculateRatio, halfIncomeOf, isApiConfigured, loadMedianIncome, ratioOf } from './incomeApi.js';
import { INCOME_RANGES, SCHOLARSHIP_LEVELS, POLICIES } from './mockData.js';
import PolicyComparison, { LoginNotice } from './PolicyComparison.jsx';

// 진행 막대의 최대값(%). 피그마 시안의 눈금(30·50·60·100%) 위치에 맞춘 값입니다.
const BAR_MAX = 125;
const BAR_TICKS = [30, 50, 60, 100];

const won = (n) => Math.round(n).toLocaleString('ko-KR');
const pct = (n) => (Math.round(n * 10) / 10).toFixed(1);
// max가 null이면 상한 없음, min과 같으면 한 값입니다.
const pctSpan = (min, max) =>
  max === null ? `${pct(min)}% 이상` : min === max ? `${pct(min)}%` : `${pct(min)}~${pct(max)}%`;
const wonSpan = (min, max) =>
  max === null ? `${won(min)}원 이상` : min === max ? `${won(min)}원` : `${won(min)}~${won(max)}원`;
const barPercent = (ratio) => Math.min(ratio, BAR_MAX) / BAR_MAX * 100;
const levelIndex = (code) => SCHOLARSHIP_LEVELS.findIndex((level) => level.value === code);
const levelLabel = (code) => SCHOLARSHIP_LEVELS[levelIndex(code)]?.label;

// API 주소가 없는 배포의 예시 정책에만 쓰는 판정입니다. API가 있으면 서버의 결과만 씁니다.
// 'ok'(충족) | 'check'(추가 정보 확인 필요) | 'no'(미충족) | 'none'(계산 결과 없음)
// 100.03%가 100.0%로 보여도 100% 이하는 아니므로, 판정에는 반올림 전 비율(exactMin·exactMax)을 씁니다.
function judge(policy, result, scholarshipLevel) {
  if (policy.type === 'scholarship') {
    if (!scholarshipLevel) return { mine: '미입력', status: 'check' };
    const isWithin = levelIndex(scholarshipLevel) <= levelIndex(policy.limit);
    return { mine: `${levelLabel(scholarshipLevel)}구간`, status: isWithin ? 'ok' : 'no' };
  }
  if (!result) return { mine: '-', status: 'none' };
  const mine = result.ratioText;
  if (result.exactMin > policy.limit) return { mine, status: 'no' };
  // 근로소득 입력란은 아직 없어서 항상 '확인 필요'로 둡니다.
  if (policy.needsEarnedIncome) return { mine: '근로소득 미입력', status: 'check' };
  // 구간이 기준에 걸치면 충족 여부를 알 수 없습니다.
  if (result.exactMax > policy.limit) return { mine, status: 'check' };
  return { mine, status: 'ok' };
}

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

function IncomeScreen({ isLoggedIn }) {
  // 기준중위소득 표. status: 'loading' | 'ready' | 'error'
  const [table, setTable] = useState({ status: 'loading', years: [], sizes: [] });
  const [tableAttempt, setTableAttempt] = useState(0);

  // 입력 중인 값 (왼쪽 '내 정보' 카드)
  const [size, setSize] = useState(null);
  const [mode, setMode] = useState('direct'); // 'direct' | 'range'
  const [incomeText, setIncomeText] = useState('');
  const [rangeIndex, setRangeIndex] = useState(null);
  // 한 번도 건드리지 않은 입력칸에는 빈 값이어도 에러를 띄우지 않습니다.
  const [editedModes, setEditedModes] = useState({ direct: false, range: false });
  const [year, setYear] = useState(null);
  const [scholarshipLevel, setScholarshipLevel] = useState('');

  const range = rangeIndex === null ? null : INCOME_RANGES[rangeIndex];
  const openRange = range !== null && range.max === null;
  // 월소득이 비어 있으면 0원으로 계산하지 않고 계산 버튼을 막습니다.
  const incomeMissing = mode === 'direct' ? incomeText === '' : range === null;
  const showIncomeError = incomeMissing && editedModes[mode];
  const canCalculate = size !== null && !incomeMissing;
  // 계산 버튼이 비활성인 이유를 버튼 위에 알려 줍니다.
  const submitGuide =
    size === null
      ? incomeMissing
        ? mode === 'direct' ? '가구원 수를 선택하고 월소득을 입력해 주세요.' : '가구원 수와 월소득 구간을 선택해 주세요.'
        : '가구원 수를 선택해 주세요.'
      : mode === 'direct' ? '월소득을 입력해 주세요.' : '월소득 구간을 선택해 주세요.';

  // 계산을 요청한 값 { size, min, max, year }. 같은 값으로 다시 눌러도 새 객체라 다시 계산합니다.
  const [request, setRequest] = useState(null);
  // 마지막으로 끝난 계산 { request, status: 'ready' | 'error', ... }
  const [outcome, setOutcome] = useState(null);
  const titleRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadTable() {
      try {
        const { years, sizes } = await loadMedianIncome(signal);
        if (signal.aborted) return;
        // 다음 해 기준이 먼저 고시돼도 기본은 지금 적용 중인 올해입니다. years는 최신순입니다.
        const thisYear = new Date().getFullYear();
        const defaultYear = (years.find((y) => y.year <= thisYear) ?? years[years.length - 1]).year;
        setTable({ status: 'ready', years, sizes });
        setYear(defaultYear);
      } catch {
        if (signal.aborted) return;
        setTable({ status: 'error', years: [], sizes: [] });
      }
    }

    loadTable();
    return () => controller.abort();
  }, [tableAttempt]);

  useEffect(() => {
    if (!request) return undefined;
    const controller = new AbortController();
    const { signal } = controller;

    async function calculate() {
      let nextOutcome;
      try {
        nextOutcome = { request, status: 'ready', ...(await calculateRatio(request, signal)) };
      } catch (error) {
        nextOutcome = { request, status: 'error', isInputError: error.status === 400 };
      }
      if (!signal.aborted) setOutcome(nextOutcome);
    }

    calculate();
    return () => controller.abort();
  }, [request]);

  const recalc = (e) => {
    e.preventDefault();
    if (!canCalculate) return;
    const directIncome = Number(incomeText.replace(/[^\d]/g, ''));
    const draftIncome =
      mode === 'direct' ? { min: directIncome, max: directIncome } : { min: range.min, max: range.max };
    setRequest({ size, ...draftIncome, year });
  };

  // 누른 '다시 시도' 버튼이 사라지므로 키보드 포커스를 남아 있는 곳으로 옮깁니다.
  const handleTableRetry = () => {
    setTable({ status: 'loading', years: [], sizes: [] });
    setTableAttempt((prev) => prev + 1);
    titleRef.current?.focus();
  };

  const handleCalcRetry = () => {
    setRequest({ ...request });
    resultRef.current?.focus();
  };

  const isCalculating = request !== null && outcome?.request !== request;
  const hasFailed = !isCalculating && outcome?.status === 'error';
  // 계산 중에는 이전 비율을 이전 입력값과 함께 보여 줍니다. 새 입력과 섞이면 틀린 결과로 보입니다.
  const applied = outcome?.status === 'ready' ? outcome.request : request;
  // 기준중위소득 표는 선택한 연도를 바로 따라가고, 결과 카드는 계산한 연도를 유지합니다.
  const selectedYear = table.years.find((y) => y.year === year);
  const shownYear = applied?.year ?? year;
  const appliedYear = table.years.find((y) => y.year === shownYear);
  const otherYear = table.years.find((y) => y.year !== shownYear);
  const median = appliedYear?.amounts.get(applied?.size);
  const otherMedian = otherYear?.amounts.get(applied?.size);
  const result = outcome?.status === 'ready'
    ? {
        ratioText: pctSpan(outcome.ratioMin, outcome.ratioMax),
        isSpan: outcome.ratioMin !== outcome.ratioMax,
        exactMin: ratioOf(applied.min, median),
        exactMax: applied.max === null ? Infinity : ratioOf(applied.max, median),
        bracketLabel: outcome.bracketLabel,
        barFrom: barPercent(outcome.ratioMin),
        barTo: barPercent(outcome.ratioMax ?? BAR_MAX),
      }
    : null;

  // 공유 버튼 결과 안내 (잠깐 보였다가 사라짐)
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const onIncomeChange = (e) => {
    setIncomeText(withCommas(readAmount(e, 10)));
    setEditedModes((prev) => ({ ...prev, direct: true }));
  };

  const handleRangeChange = (e) => {
    setRangeIndex(e.target.value === '' ? null : Number(e.target.value));
    setEditedModes((prev) => ({ ...prev, range: true }));
  };

  return (
    <SiteLayout>
      <div className="sl-wrap income-page">
        <Breadcrumb items={[['소득 분석']]} />
        <div className="ia-title-row">
          <div>
            <h1 className="ia-title" ref={titleRef} tabIndex={-1}>소득 분석</h1>
            <p className="ia-subtitle">기준중위소득 대비 내 소득 위치와 정책별 소득 기준을 비교해요</p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        <div role="status">
          {table.status === 'loading' && (
            <div className="ia-card ia-section ia-state"><p>기준중위소득을 불러오고 있어요.</p></div>
          )}
        </div>
        {table.status === 'error' && (
          <div className="ia-card ia-section ia-state">
            <p role="alert">기준중위소득을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
            <button type="button" className="sl-btn ia-retry" onClick={handleTableRetry}>다시 시도</button>
          </div>
        )}
        {table.status === 'ready' && (
          <>
            <div className="ia-top">
              {/* 내 정보 입력 */}
              <form className="ia-card ia-form" onSubmit={recalc}>
                <h2 className="ia-card-title">내 정보</h2>

                <fieldset>
                  <legend>가구원 수</legend>
                  <div className="ia-sizes">
                    {table.sizes.map((n) => (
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
                      <input inputMode="numeric" value={incomeText} onChange={onIncomeChange} aria-label="가구 월소득" aria-invalid={showIncomeError} aria-describedby="ia-income-msg" />
                      <span>원</span>
                    </label>
                  ) : (
                    <label className="ia-input">
                      <select value={rangeIndex ?? ''} onChange={handleRangeChange} aria-label="가구 월소득 구간" aria-invalid={showIncomeError} aria-describedby="ia-income-msg">
                        <option value="">선택 안 함</option>
                        {INCOME_RANGES.map((r, i) => (
                          <option key={r.label} value={i}>{r.label}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  {showIncomeError ? (
                    <p className="ia-hint ia-hint-error" id="ia-income-msg" role="alert">
                      <InfoIcon />
                      {mode === 'direct' ? '월소득을 입력해 주세요. 소득이 없으면 0을 입력해요.' : '월소득 구간을 선택해 주세요.'}
                    </p>
                  ) : (
                    <p className="ia-hint" id="ia-income-msg">
                      <InfoIcon />
                      {mode === 'direct'
                        ? '가구원 전체의 월평균 소득을 합쳐서 입력해요.'
                        : openRange
                          ? `상한이 없는 구간이라 ${won(range.min)}원 이상으로 계산해요. 정확히 보려면 직접 입력을 이용하세요.`
                          : '선택한 구간의 최저·최고 금액으로 비율 범위를 계산해요.'}
                    </p>
                  )}
                </fieldset>

                <fieldset>
                  <legend>기준 연도</legend>
                  <div className="ia-segment">
                    {table.years.map(({ year: y }) => (
                      <button key={y} type="button" className={year === y ? 'on' : ''} aria-pressed={year === y} onClick={() => setYear(y)}>{y}년</button>
                    ))}
                  </div>
                </fieldset>

                <div className="ia-submit">
                  {!canCalculate && (
                    <p className="ia-hint" id="ia-submit-msg">
                      <InfoIcon />
                      {submitGuide}
                    </p>
                  )}
                  <button type="submit" className="ia-btn-primary" disabled={!canCalculate} aria-describedby={canCalculate ? undefined : 'ia-submit-msg'}>
                    <CalculatorIcon />
                    {request ? '다시 계산' : '계산하기'}
                  </button>
                </div>
              </form>

              {/* 결과 */}
              <section className="ia-card ia-result" aria-label="계산 결과" aria-live="polite" aria-busy={isCalculating} ref={resultRef} tabIndex={-1}>
                <div className="ia-result-head">
                  <span>기준중위소득 대비</span>
                  <span className="ia-basis">{shownYear}년 기준</span>
                  {isCalculating && <span className="ia-calculating">계산 중</span>}
                </div>
                {result && (
                  <>
                    <div className="ia-result-main">
                      <strong className={result.isSpan ? 'ia-ratio is-span' : 'ia-ratio'}>{result.ratioText}</strong>
                      <div>
                        <p className="ia-ratio-desc">{applied.size}인 가구 기준중위소득 {won(median)}원</p>
                        <p className="ia-ratio-formula">월 {wonSpan(applied.min, applied.max)} ÷ {won(median)}원 × 100</p>
                      </div>
                    </div>

                    {/* 한쪽 막대의 폭이 0이면 남은 막대의 끝이 바깥 끝이라 둥글게 둡니다. */}
                    <div className={result.barFrom > 0 && result.barTo > result.barFrom ? 'ia-bar is-joined' : 'ia-bar'} role="img" aria-label={`기준중위소득의 ${result.ratioText}`}>
                      <div className="ia-bar-fill" style={{ width: `${result.barFrom}%` }} />
                      {result.isSpan ? (
                        <div className="ia-bar-span" style={{ left: `${result.barFrom}%`, width: `${result.barTo - result.barFrom}%` }} />
                      ) : (
                        <div className="ia-bar-marker" style={{ left: `${result.barFrom}%` }} />
                      )}
                    </div>
                    <div className="ia-ticks">
                      {BAR_TICKS.map((t) => (
                        <span key={t} style={{ left: `${(t / BAR_MAX) * 100}%` }}>{t}%</span>
                      ))}
                    </div>
                  </>
                )}
                {!request && <p className="ia-state">가구원 수와 월소득을 입력하고 계산해 주세요.</p>}
                {request && !result && !hasFailed && <p className="ia-state">비율을 계산하고 있어요.</p>}
                {hasFailed && (
                  <div className="ia-state">
                    {outcome.isInputError ? (
                      <p>입력한 값으로 계산할 수 없어요. 가구원 수와 월소득을 확인한 뒤 다시 계산해 주세요.</p>
                    ) : (
                      <>
                        <p>비율을 계산하지 못했어요. 잠시 후 다시 시도해 주세요.</p>
                        <button type="button" className="sl-btn ia-retry" onClick={handleCalcRetry}>다시 시도</button>
                      </>
                    )}
                  </div>
                )}

                <dl className="ia-rows">
                  {result && otherYear && (
                    <div>
                      <dt>{otherYear.year}년 기준으로는</dt>
                      <dd>
                        {pctSpan(
                          ratioOf(applied.min, otherMedian),
                          applied.max === null ? null : ratioOf(applied.max, otherMedian),
                        )} (기준 {won(otherMedian)}원)
                      </dd>
                    </div>
                  )}
                  {result && (
                    <div>
                      <dt>정부24 중위소득 구간</dt>
                      <dd>{result.bracketLabel ?? '여러 구간에 걸칠 수 있어요'}</dd>
                    </div>
                  )}
                  <div>
                    <dt>학자금 지원구간</dt>
                    <dd>
                      {scholarshipLevel ? `${levelLabel(scholarshipLevel)}구간 (직접 입력)` : '재단이 산정해요. 통지받은 구간을 입력하면 더 정확해요'}
                      <select className="ia-level" value={scholarshipLevel} onChange={(e) => setScholarshipLevel(e.target.value)} aria-label="통지받은 학자금 지원구간">
                        <option value="">구간 입력</option>
                        {SCHOLARSHIP_LEVELS.map(({ value, label }) => (
                          <option key={value} value={value}>{label}구간</option>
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
                <h2 className="ia-section-title">{year}년 기준중위소득</h2>
                <p className="ia-section-desc">보건복지부 고시 · 월 기준(원)</p>
              </div>
              <div className="ia-table-wrap">
                <table className="ia-table">
                  <thead>
                    <tr>
                      <th scope="col">가구원 수</th>
                      {table.sizes.map((n) => (
                        <th key={n} scope="col">{n}인</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[100, 50].map((rate) => (
                      <tr key={rate}>
                        <th scope="row">{rate}%</th>
                        {table.sizes.map((n) => {
                          const amount = selectedYear.amounts.get(n);
                          return <td key={n}>{won(rate === 50 ? halfIncomeOf(year, n, amount) : amount)}</td>;
                        })}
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
                <p className="ia-section-desc">
                  {isApiConfigured ? '관심 정책을 최대 20개까지 비교해요. 정책마다 보는 소득 기준이 달라요' : '정책마다 보는 소득 기준이 달라요'}
                </p>
              </div>
              {isApiConfigured && isLoggedIn && <PolicyComparison request={request} kosafBracket={scholarshipLevel} />}
              {isApiConfigured && !isLoggedIn && <LoginNotice />}
              {!isApiConfigured && (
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
                        const r = judge(p, result, scholarshipLevel);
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
              )}
            </section>
          </>
        )}
        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}

// 계정이 바뀌면 앞사람이 입력한 값과 비교 결과가 남거나 새 계정으로 보내지지 않도록 화면을 새로 만듭니다.
function IncomeAnalysisPage() {
  const user = useUser();
  return <IncomeScreen key={user?.userId ?? 'guest'} isLoggedIn={!!user} />;
}

export default IncomeAnalysisPage;
