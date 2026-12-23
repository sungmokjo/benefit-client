import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import SiteLayout, { SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { useUser } from '../../auth/session.js';
import { Alert, Icon, Mark, PageHead, StatusBadge } from '../benefits/ui/BenefitsUi.jsx';
import { fetchComparison, fetchDuplicates, fetchFavorites, toDuplicates, toSentences, toTable } from './compareApi.js';
import { MAX_COMPARE } from './compareData.js';

// load(arg, signal)를 부르고, arg가 바뀌거나 화면을 떠나면 요청을 취소해요. load는 컴포넌트 밖의 함수여야 해요.
function useRequest(load, arg) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null });
  const key = `${arg}#${tick}`;

  useEffect(() => {
    const controller = new AbortController();
    load(arg, controller.signal).then(
      data => { if (!controller.signal.aborted) setResult({ key, data }); },
      error => { if (!controller.signal.aborted) setResult({ key, error }); },
    );
    return () => controller.abort();
  }, [load, arg, key]);

  const reload = useCallback(() => setTick(n => n + 1), []);
  const current = result.key === key ? result : null;
  return { data: current?.data, error: current?.error, loading: !current, reload };
}

// 제공 중단 정책이 하나라도 요청에 섞이면 서버가 비교 전체를 404로 거절해요.
const isComparable = card => card.available !== false;

// URL에 ids가 없으면(null) 비교할 수 있는 관심 정책 앞 3개, 있으면(빈 값 포함) 그중 비교할 수 있는 것만 골라요.
function selectIds(idsParam, favorites) {
  const comparableIds = favorites.filter(isComparable).map(card => card.id);
  if (idsParam === null) return { ids: comparableIds.slice(0, 3), hasDropped: false, hasUnavailable: false };
  const requested = [...new Set(idsParam.split(',').map(id => id.trim()).filter(Boolean))];
  const known = new Set(favorites.map(card => card.id));
  const comparable = new Set(comparableIds);
  return {
    ids: requested.filter(id => comparable.has(id)).slice(0, MAX_COMPARE),
    hasDropped: requested.some(id => !known.has(id)),
    hasUnavailable: requested.some(id => known.has(id) && !comparable.has(id)),
  };
}

function Message({ title, children, role }) {
  return (
    <div className="cp-empty" role={role}>
      <b>{title}</b>
      {children}
    </div>
  );
}

function PickerDialog({ candidates, remaining, onAdd, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  // close()로 닫아야 브라우저가 열기 전 버튼으로 포커스를 돌려줘요.
  const close = () => ref.current.close();

  return (
    <dialog ref={ref} className="cp-dialog cp-modal" aria-labelledby="cp-dialog-title" onClose={onClose}>
      <div className="cp-dialog-head">
        <h2 id="cp-dialog-title">관심 정책에서 추가</h2>
        <button type="button" className="cp-remove" aria-label="닫기" onClick={close}><Icon name="x" size={18} /></button>
      </div>
      <p className="cp-dialog-sub">{remaining}개 더 담을 수 있어요</p>
      {candidates.length === 0 ? (
        <p className="cp-dialog-empty">담을 수 있는 관심 정책이 없어요.</p>
      ) : (
        <ul className="cp-pick">
          {candidates.map(card => (
            <li key={card.id}>
              <div>
                <b>{card.name}</b>
                <small>
                  {[card.organization, !isComparable(card) && '제공 중단되어 비교에 담을 수 없어요'].filter(Boolean).join(' · ')}
                </small>
              </div>
              <button type="button" className="sl-btn" aria-label={`${card.name} 담기`} disabled={!isComparable(card)}
                onClick={() => { close(); onClose(); onAdd(card.id); }}>담기</button>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}

function PolicyHead({ card, ids, onRemove }) {
  return (
    <th scope="col">
      <div className="cp-head">
        <span className="cp-badges">
          {card.status && card.statusLabel && <StatusBadge status={card.status}>{card.statusLabel}</StatusBadge>}
        </span>
        <button type="button" className="cp-remove" aria-label={`${card.name} 비교에서 빼기`}
          onClick={() => onRemove(card.id)}><Icon name="x" size={18} /></button>
      </div>
      <Link to={`/benefits/${encodeURIComponent(card.id)}?compare=${ids.map(encodeURIComponent).join(',')}`}
        className="cp-name">{card.name}</Link>
      <small>{card.organization}</small>
    </th>
  );
}

const resultMarks = {
  PASS: { mark: 'pass', label: '충족' },
  UNKNOWN: { mark: 'check', label: '확인 필요' },
  FAIL: { mark: 'fail', label: '미충족' },
};

// 판정이 있으면 앞에 ✓(충족)·?(확인 필요)·✕(미충족)를 붙이고, 스크린 리더에는 글로 알려 줘요.
function CellContent({ cell }) {
  const text = cell.highlight
    ? <strong className="cp-hl"><span className="bx-hidden">강조: </span>{cell.text}</strong>
    : cell.text;
  if (!cell.result) return text;
  const { mark, label } = resultMarks[cell.result];
  return (
    <span className="cp-cell">
      <Mark result={mark} />
      <span>{text}</span>
      <span className="bx-hidden"> ({label})</span>
    </span>
  );
}

function CompareTable({ table, cards, onRemove, onPick }) {
  const count = table.columnIds.length;
  const canAdd = count < MAX_COMPARE;
  return (
    <div className="cp-scroll bx-card">
      <table className="cp-table">
        <thead>
          <tr>
            <th scope="col" className="cp-label">비교 항목</th>
            {table.columnIds.map(id => (
              <PolicyHead key={id} card={cards.get(id)} ids={table.columnIds} onRemove={onRemove} />
            ))}
            {canAdd && (
              <th scope="col" className="cp-add-col">
                <button type="button" className="cp-add" onClick={onPick}>
                  <i><Icon name="plus" size={22} strokeWidth={1.8} /></i>정책 추가<small>최대 {MAX_COMPARE}개</small>
                </button>
              </th>
            )}
            {Array.from({ length: MAX_COMPARE - count - 1 }, (_, i) => <th key={`blank-${i}`} aria-hidden="true" />)}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={`${row.item}-${rowIndex}`}>
              <th scope="row" className="cp-label">{row.label}</th>
              {row.cells.map((cell, i) => (
                <td key={table.columnIds[i]}>
                  <CellContent cell={cell} />
                </td>
              ))}
              {Array.from({ length: MAX_COMPARE - count }, (_, i) => (
                <td key={`blank-${i}`} className={i === 0 ? 'cp-add-col' : ''} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Sentences({ title, list }) {
  if (list.length === 0) return null;
  return (
    <section className="cp-section">
      <h2>{title}</h2>
      <ul>{list.map((sentence, i) => <li key={i}>{sentence}</li>)}</ul>
    </section>
  );
}

function DuplicateResult({ analysis, favorites }) {
  if (analysis.loading) return <p role="status">중복 수혜를 확인하고 있어요.</p>;
  if (analysis.error?.code === 'NOT_ENOUGH_POLICIES') return <p>중복 수혜를 분석할 정책이 충분하지 않아요.</p>;

  let result = null;
  if (!analysis.error) {
    try {
      result = toDuplicates(analysis.data, favorites);
    } catch {
      result = null;
    }
  }
  if (!result) {
    return (
      <div role="alert">
        <p>중복 수혜 여부를 확인하지 못했어요.</p>
        <button type="button" className="sl-btn" onClick={analysis.reload}>중복 수혜 다시 확인</button>
      </div>
    );
  }

  return (
    <>
      {result.warnings.map((warning, i) => (
        <Alert key={i} tone="warn" title={warning.names}>{warning.message}</Alert>
      ))}
      {result.pairs.length > 0 && (
        <ul className="cp-pairs">
          {result.pairs.map((pair, i) => (
            <li key={i}>
              <b>{pair.names}</b>
              <p>{pair.message || (!pair.condition && !pair.excerpt && '등록된 관계 설명이 없어요. 각 공고에서 확인해 주세요.')}</p>
              {pair.condition && <p>조건: {pair.condition}</p>}
              {pair.excerpt && <blockquote>{pair.excerpt}</blockquote>}
              {(pair.date || pair.url) && (
                <p className="cp-source">
                  {pair.date && <span>근거 기준일 {pair.date}</span>}
                  {pair.url && <a href={pair.url} target="_blank" rel="noreferrer">근거 원문 보기 (새 창)</a>}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Comparison({ policyIds, cards, favorites, resynced, onStale, onReloadFavorites, onRemove, onPick, onReset }) {
  const comparison = useRequest(fetchComparison, policyIds);
  const analysis = useRequest(fetchDuplicates, policyIds);
  const code = comparison.error?.code;
  const isStale = code === 'NOT_IN_FAVORITES';

  useEffect(() => {
    if (isStale) onStale();
  }, [isStale, onStale]);

  function renderTable() {
    if (comparison.loading || (isStale && !resynced)) {
      return <p className="cp-empty" role="status">비교 결과를 불러오고 있어요.</p>;
    }
    if (comparison.error) {
      let title = '비교 결과를 불러오지 못했어요';
      if (isStale) title = '관심 정책에 없는 정책이 있어 비교하지 못했어요';
      if (code === 'POLICY_SELECTION_OUT_OF_RANGE') title = `정책은 2개에서 ${MAX_COMPARE}개까지 비교할 수 있어요`;
      return (
        <Message title={title} role="alert">
          <p>{isStale ? '관심 정책을 확인한 뒤 다시 골라 주세요.' : '잠시 후 다시 시도해 주세요.'}</p>
          {/* 정책이 없어졌다면 같은 요청은 또 실패해서, 관심 정책부터 다시 받아요. */}
          <button type="button" className="sl-btn"
            onClick={isStale || code === 'POLICY_NOT_FOUND' ? onReloadFavorites : comparison.reload}>다시 시도</button>
          <button type="button" className="sl-btn" onClick={onReset}>다시 고르기</button>
        </Message>
      );
    }
    const table = toTable(comparison.data, policyIds.split(','));
    if (!table) {
      return (
        <Message title="비교 결과를 읽지 못했어요" role="alert">
          <p>잠시 후 다시 시도해 주세요.</p>
          <button type="button" className="sl-btn" onClick={comparison.reload}>다시 시도</button>
        </Message>
      );
    }
    return (
      <>
        <CompareTable table={table} cards={cards} onRemove={onRemove} onPick={onPick} />
        <Sentences title="비교해 보면" list={toSentences(comparison.data.factSentences)} />
        <Sentences title="확인해 주세요" list={toSentences(comparison.data.notices)} />
      </>
    );
  }

  return (
    <>
      {renderTable()}
      <section className="cp-section">
        <h2>중복 수혜</h2>
        <DuplicateResult analysis={analysis} favorites={favorites} />
        <p>등록된 제한이 없다고 함께 받을 수 있다는 뜻은 아니에요. 각 공고에서 확인해 주세요.</p>
      </section>
    </>
  );
}

function CompareScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const favorites = useRequest(fetchFavorites, 'favorites');
  const [picker, setPicker] = useState(false);
  const [resynced, setResynced] = useState(false);
  const resyncedRef = useRef(false);
  const areaRef = useRef(null);
  const reloadFavorites = favorites.reload;

  // 비교 API가 '관심 정책이 아니에요'라고 하면 목록을 한 번만 다시 받아요. 반복 호출은 하지 않아요.
  const resync = useCallback(() => {
    if (resyncedRef.current) return;
    resyncedRef.current = true;
    setResynced(true);
    reloadFavorites();
  }, [reloadFavorites]);

  const list = favorites.data ?? [];
  const cards = new Map(list.map(card => [card.id, card]));
  const { ids, hasDropped, hasUnavailable } = selectIds(searchParams.get('ids'), list);
  const comparableCount = list.filter(isComparable).length;
  const isReady = !favorites.loading && !favorites.error;
  const hasEnough = isReady && comparableCount >= 2;
  const canAdd = hasEnough && ids.length < MAX_COMPARE;

  const setIds = next => setSearchParams({ ids: next.join(',') }, { replace: true });
  const remove = id => {
    setIds(ids.filter(selectedId => selectedId !== id));
    areaRef.current?.focus();
  };
  const pick = () => { if (canAdd) setPicker(true); };
  // 더 담을 수 없게 되면 열림 상태를 남기지 않아, 나중에 대화상자가 저절로 열리지 않게 해요.
  if (picker && !canAdd) setPicker(false);
  const reset = () => {
    setIds([]);
    areaRef.current?.focus();
  };

  function renderContent() {
    if (favorites.loading) return <p className="cp-empty" role="status">관심 정책을 불러오고 있어요.</p>;
    if (favorites.error) {
      return (
        <Message title="관심 정책을 불러오지 못했어요" role="alert">
          <p>잠시 후 다시 시도해 주세요.</p>
          <button type="button" className="sl-btn" onClick={favorites.reload}>다시 시도</button>
        </Message>
      );
    }
    if (comparableCount < 2) {
      let detail = list.length === 1 ? '지금은 1개만 담겨 있어요.' : '담은 관심 정책이 없어요.';
      if (comparableCount < list.length) {
        detail = `제공이 중단된 정책은 비교할 수 없어요. ${comparableCount === 1
          ? '지금 비교할 수 있는 정책은 1개예요.'
          : '지금 비교할 수 있는 정책이 없어요.'}`;
      }
      return (
        <Message title="관심 정책을 2개 이상 담아 주세요">
          <p>{detail}</p>
          <Link className="sl-btn bx-btn sl-btn-primary" to="/policies">전체 정책 보기</Link>
        </Message>
      );
    }
    if (ids.length < 2) {
      return (
        <Message title={ids.length === 0 ? '비교할 정책이 없어요' : '정책을 하나 더 골라 주세요'}>
          <p>
            {ids.length === 0
              ? '관심 정책에서 2개 이상 골라 지원 내용과 조건을 나란히 비교해 보세요.'
              : `‘${cards.get(ids[0]).name}’만 담겨 있어요. 2개부터 비교할 수 있어요.`}
          </p>
          <button type="button" className="sl-btn bx-btn sl-btn-primary" onClick={pick}>관심 정책에서 추가</button>
        </Message>
      );
    }
    const policyIds = ids.join(',');
    return (
      <Comparison key={policyIds} policyIds={policyIds} cards={cards} favorites={list} resynced={resynced}
        onStale={resync} onReloadFavorites={favorites.reload} onRemove={remove} onPick={pick} onReset={reset} />
    );
  }

  return (
    <>
      <PageHead crumbs={[['혜택 비교']]} title="혜택 비교" lead={`관심 정책을 최대 ${MAX_COMPARE}개까지 나란히 비교해요`}
        actions={(
          <button type="button" className="sl-btn bx-btn-lg" onClick={pick} disabled={!canAdd}>
            <Icon name="bookmark" size={18} /> 관심 정책에서 추가
          </button>
        )} />

      {resynced && isReady && <p className="cp-status" role="status">관심 정책 목록을 다시 불러왔어요.</p>}
      {hasEnough && hasDropped && (
        <p className="cp-status" role="status">관심 정책에 없는 정책은 비교에서 뺐어요. 비교하려면 먼저 관심 정책에 담아 주세요.</p>
      )}
      {hasEnough && hasUnavailable && (
        <p className="cp-status" role="status">제공이 중단된 정책은 비교에서 뺐어요.</p>
      )}
      <div ref={areaRef} tabIndex={-1}>{renderContent()}</div>

      {picker && canAdd && (
        <PickerDialog candidates={list.filter(card => !ids.includes(card.id))} remaining={MAX_COMPARE - ids.length}
          onAdd={id => { setIds([...ids, id]); areaRef.current?.focus(); }} onClose={() => setPicker(false)} />
      )}
    </>
  );
}

function LoginNotice() {
  const location = useLocation();
  return (
    <>
      <PageHead crumbs={[['혜택 비교']]} title="혜택 비교" actions={null} />
      <Message title="로그인하면 관심 정책을 비교할 수 있어요">
        <p>관심 정책에 담은 정책을 나란히 볼 수 있어요.</p>
        <Link className="sl-btn bx-btn sl-btn-primary" to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>
      </Message>
    </>
  );
}

// 계정이 바뀌면 앞사람의 비교 내용이 남지 않도록 화면 전체를 새로 만들어요.
export default function ApiCompare() {
  const user = useUser();
  return (
    <SiteLayout>
      <div className="sl-wrap bx-page cp">
        {user ? <CompareScreen key={user.userId} /> : <LoginNotice />}
        <SatisfactionSurvey />
      </div>
    </SiteLayout>
  );
}
