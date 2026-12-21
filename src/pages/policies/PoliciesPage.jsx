import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { filterGroups, defaultFilters, judgeOptions, judgeInfo, policies } from './policiesData.js';
import './PoliciesPage.css';

const PAGE_SIZE = 10;
const sortOptions = ['관련도순', '마감 임박순', '최신 등록순'];
const ddayNumber = d => (d.startsWith('D-') ? Number(d.slice(2)) : 999);

export default function PoliciesPage() {
  const [input, setInput] = useState('장학금');
  const [query, setQuery] = useState('장학금');
  const [filters, setFilters] = useState(defaultFilters);
  const [judges, setJudges] = useState([]);
  const [showExcluded, setShowExcluded] = useState(true);
  const [sort, setSort] = useState(sortOptions[0]);
  const [page, setPage] = useState(1);
  const [saved, setSaved] = useState({});
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const list = useMemo(() => {
    const q = query.trim();
    const result = policies.filter(p => {
      if (q && !`${p.title} ${p.agency} ${p.category} ${p.keywords}`.includes(q)) return false;
      if (filters.category.length && !filters.category.includes(p.category)) return false;
      if (filters.status.length && !filters.status.includes(p.status)) return false;
      if (filters.region.length && !filters.region.includes(p.region)) return false;
      const excluded = p.judge === 'INELIGIBLE' || p.judge === 'PARTIAL';
      if (excluded) return showExcluded;
      if (judges.length && !judges.includes(p.judge)) return false;
      return true;
    });
    if (sort === '마감 임박순') return [...result].sort((a, b) => ddayNumber(a.dday) - ddayNumber(b.dday));
    if (sort === '최신 등록순') return [...result].sort((a, b) => b.registered.localeCompare(a.registered));
    return result;
  }, [query, filters, judges, showExcluded, sort]);

  function toggle(groupKey, option) {
    setFilters(prev => {
      const values = prev[groupKey];
      return { ...prev, [groupKey]: values.includes(option) ? values.filter(v => v !== option) : [...values, option] };
    });
    setPage(1);
  }

  function toggleJudge(key) {
    setJudges(prev => (prev.includes(key) ? prev.filter(v => v !== key) : [...prev, key]));
    setPage(1);
  }

  function reset() {
    setFilters({ category: [], status: [], region: [] });
    setJudges([]);
    setShowExcluded(true);
    setPage(1);
  }

  function search(e) {
    e.preventDefault();
    setQuery(input);
    setPage(1);
  }

  function toggleSave(p) {
    const next = !saved[p.id];
    setSaved(prev => ({ ...prev, [p.id]: next }));
    setToast(next ? '관심 정책에 담았어요' : '관심 정책에서 뺐어요');
  }

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const shown = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <SiteLayout>
      <div className="sl-wrap pl">
        <Breadcrumb items={[['전체 정책']]} />
        <div className="pl-title-row">
          <div>
            <h1>전체 정책 탐색</h1>
            <p className="pl-sub">판정과 관계없이 모든 정책을 찾아볼 수 있어요. 해당하지 않는 정책은 이유를 함께 보여드려요.</p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        <form className="pl-search" onSubmit={search} role="search">
          <label htmlFor="pl-q" className="pl-hidden">정책 검색</label>
          <input id="pl-q" value={input} onChange={e => setInput(e.target.value)} placeholder="정책 이름, 기관, 키워드로 검색" />
          {input && <button type="button" className="pl-clear" onClick={() => setInput('')} aria-label="검색어 지우기">×</button>}
          <button type="submit" className="sl-btn sl-btn-dark">검색</button>
        </form>

        <div className="pl-body">
          <aside className="pl-filter" aria-label="검색 조건">
            <div className="pl-filter-head">
              <h2>검색 조건</h2>
              <button type="button" onClick={reset}>초기화</button>
            </div>
            {filterGroups.map(group => (
              <fieldset key={group.key}>
                <legend>{group.label}</legend>
                {group.options.map(option => (
                  <label key={option}>
                    <input type="checkbox" checked={filters[group.key].includes(option)} onChange={() => toggle(group.key, option)} />
                    {option}
                  </label>
                ))}
              </fieldset>
            ))}
            <fieldset>
              <legend>판정 상태</legend>
              {judgeOptions.map(([key, label]) => (
                <label key={key}>
                  <input type="checkbox" checked={judges.includes(key)} onChange={() => toggleJudge(key)} />
                  {label}
                </label>
              ))}
              <label>
                <input type="checkbox" checked={showExcluded} onChange={() => { setShowExcluded(v => !v); setPage(1); }} />
                해당하지 않는 정책도 보기
              </label>
            </fieldset>
          </aside>

          <section className="pl-results">
            <div className="pl-results-head">
              <p>검색 결과 <b>{list.length}</b>개</p>
              <label>
                <span className="pl-hidden">정렬</span>
                <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}>
                  {sortOptions.map(o => <option key={o}>{o}</option>)}
                </select>
              </label>
            </div>

            {list.length === 0 ? (
              <p className="pl-empty">조건에 맞는 정책이 없어요. 검색 조건을 바꿔 보세요.</p>
            ) : (
              <ul className="pl-list">
                {shown.map(p => {
                  const [label, tone] = judgeInfo[p.judge];
                  const excluded = p.judge === 'INELIGIBLE' || p.judge === 'PARTIAL';
                  return (
                    <li key={p.id} className={excluded ? 'is-excluded' : ''}>
                      <div className="pl-item-main">
                        <div className="pl-meta">
                          <span className={`sl-label sl-label-${tone}`}>{label}</span>
                          <span className={p.dday.startsWith('D-') && ddayNumber(p.dday) <= 7 ? 'pl-dday is-urgent' : 'pl-dday'}>{p.dday}</span>
                          <span>{p.category}</span>
                        </div>
                        <Link to={`/benefits/${p.id}`} className="pl-item-title">{p.title}</Link>
                        <span className="pl-agency">{p.agency}</span>
                        <p className={`pl-reason pl-reason-${excluded ? 'no' : tone}`}>
                          <b>{excluded ? '해당하지 않는 이유' : '판정 근거'}</b> {p.reason}
                        </p>
                      </div>
                      <button type="button" className="sl-btn pl-save" aria-pressed={!!saved[p.id]} onClick={() => toggleSave(p)}>
                        {saved[p.id] ? '관심 정책 ✓' : '관심 정책'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {list.length > 0 && (
              <nav className="pl-pages" aria-label="페이지">
                <button type="button" disabled={page === 1} onClick={() => setPage(p => p - 1)} aria-label="이전 페이지">‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                  <button key={n} type="button" aria-current={page === n ? 'page' : undefined} onClick={() => setPage(n)}>{n}</button>
                ))}
                <button type="button" disabled={page === totalPages} onClick={() => setPage(p => p + 1)} aria-label="다음 페이지">›</button>
              </nav>
            )}
          </section>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
