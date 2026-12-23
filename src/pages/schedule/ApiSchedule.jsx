import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useApi from '../../api/useApi.js';
import { useUser } from '../../auth/session.js';
import SiteLayout, { Breadcrumb, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import Icon from './ScheduleIcon.jsx';
import {
  addDays, buildMonth, dDay, koreaTodayKey, legendTypes, parseKey, shortDate, toKey, toViewEvents, typeNames, urgency, weekdays,
} from './scheduleFormat.js';
import './SchedulePage.css';

// 서버는 한 번에 최대 93일까지 받아요. 다가오는 일정은 오늘부터 90일 뒤까지만 물어봅니다.
const UPCOMING_DAYS = 90;
const SCOPE_HINT = '관심 정책·신청 중인 정책의 일정만 보여요.';

function schedulePath(from, to) {
  return `/me/schedules?from=${from}&to=${to}`;
}

function detailPath(policyId) {
  return `/benefits/${encodeURIComponent(policyId)}`;
}

// policyId가 있으면 정책 상세로 가는 링크, 없으면 글자만 보여 줘요.
function PolicyLink({ policyId, children }) {
  if (policyId == null) return <span>{children}</span>;
  // 달력 아래쪽에서 눌러도 다음 화면은 맨 위부터 보이게 해요. 새 탭으로 열 때는 그대로 둬요.
  const scrollTop = e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) window.scrollTo(0, 0); };
  return <Link className="sch-event-link" to={detailPath(policyId)} onClick={scrollTop}>{children}</Link>;
}

function LoadError({ error, onRetry }) {
  return (
    <div className="sch-empty sch-error">
      <div role="alert">
        <p>일정을 불러오지 못했어요.</p>
        <p>{error.message}</p>
      </div>
      <button type="button" className="sch-btn" onClick={onRetry}>다시 시도</button>
    </div>
  );
}

function LoginNotice() {
  const location = useLocation();
  return (
    <div className="sch-card sch-empty sch-login">
      <p>로그인하면 내 신청 일정을 볼 수 있어요.</p>
      <Link className="sl-btn sl-btn-primary" to="/login" state={{ from: location.pathname + location.search }}>로그인</Link>
    </div>
  );
}

function Calendar({ todayKey }) {
  const [cursor, setCursor] = useState(() => {
    const today = parseKey(todayKey);
    return { year: today.getFullYear(), month: today.getMonth() };
  });
  const [view, setView] = useState('month');
  const [selectedKey, setSelectedKey] = useState(null);
  const areaRef = useRef(null);

  const days = buildMonth(cursor.year, cursor.month);
  const { data, error, loading, reload } = useApi(schedulePath(toKey(days[0]), toKey(days[days.length - 1])));
  const events = toViewEvents(data?.events);
  const byDate = new Map();
  events.forEach(event => byDate.set(event.date, [...(byDate.get(event.date) ?? []), event]));
  const monthKey = toKey(new Date(cursor.year, cursor.month, 1)).slice(0, 7);
  const monthEvents = events.filter(event => event.date.startsWith(monthKey));
  const selectedEvents = byDate.get(selectedKey) ?? [];
  const isReady = !loading && !error;

  function moveMonth(step) {
    setCursor(({ year, month }) => {
      const next = new Date(year, month + step, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
    setSelectedKey(null);
  }

  function goToday() {
    const today = parseKey(todayKey);
    setCursor({ year: today.getFullYear(), month: today.getMonth() });
    setSelectedKey(todayKey);
  }

  // 누른 버튼이 사라지므로 키보드 포커스를 달력 영역으로 옮깁니다.
  function retry() {
    reload();
    areaRef.current?.focus();
  }

  function renderMonth() {
    return (
      <>
        <div className="sch-grid sch-weekdays">{weekdays.map((name, i) => <div key={name} className={i === 0 ? 'sun' : ''}>{name}</div>)}</div>
        <div className="sch-grid sch-days">
          {days.map(date => {
            const key = toKey(date);
            const list = byDate.get(key) ?? [];
            const classes = ['sch-day', date.getMonth() !== cursor.month && 'outside', date.getDay() === 0 && 'sun', key === todayKey && 'today', key === selectedKey && 'selected'].filter(Boolean).join(' ');
            return (
              <button type="button" key={key} className={classes} aria-pressed={key === selectedKey}
                onClick={() => setSelectedKey(key === selectedKey ? null : key)}
                aria-label={`${date.getMonth() + 1}월 ${date.getDate()}일${list.length ? `, 일정 ${list.length}개` : ''}`}>
                <span className="sch-date" aria-hidden="true">{date.getDate()}</span>
                {list.map(event => (
                  <span key={event.key} className={`sch-chip ${event.kind}`} title={`${typeNames[event.kind]} · ${event.title}`}>
                    <span className="sch-chip-text">{event.chip}</span>
                  </span>
                ))}
              </button>
            );
          })}
        </div>
        {isReady && events.length === 0 && <p className="sch-empty sch-grid-empty">이 기간에는 등록된 일정이 없어요. {SCOPE_HINT}</p>}
        {isReady && selectedKey && (
          <div className="sch-day-detail">
            <b>{shortDate(selectedKey)} 일정</b>
            {selectedEvents.length ? (
              <ul>
                {selectedEvents.map(event => (
                  <li key={event.key}>
                    <span className={`sch-dot ${event.kind}`} />
                    <span><PolicyLink policyId={event.policyId}>{event.title}</PolicyLink>{event.time && ` · ${event.time}`}</span>
                  </li>
                ))}
              </ul>
            ) : <p>이 날은 등록된 일정이 없어요. {SCOPE_HINT}</p>}
          </div>
        )}
      </>
    );
  }

  function renderList() {
    if (!isReady) return null;
    if (!monthEvents.length) return <p className="sch-empty">이번 달에는 등록된 일정이 없어요. {SCOPE_HINT}</p>;
    return (
      <div className="sch-list">
        {monthEvents.map(event => (
          <div key={event.key} className="sch-list-row">
            <span className="sch-list-date">{shortDate(event.date)}</span>
            <span className={`sch-label ${event.kind}`}>{typeNames[event.kind]}</span>
            <span className="sch-list-title"><PolicyLink policyId={event.policyId}>{event.title}</PolicyLink>{event.time && <small> · {event.time}</small>}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className="sch-calendar" aria-label="신청 일정 달력" ref={areaRef} tabIndex={-1}>
      <div className="sch-cal-toolbar">
        <div className="sch-month-nav">
          <button type="button" className="sch-round" aria-label="이전 달" onClick={() => moveMonth(-1)}><Icon name="left" /></button>
          <h2 aria-live="polite">{cursor.year}년 {cursor.month + 1}월</h2>
          <button type="button" className="sch-round" aria-label="다음 달" onClick={() => moveMonth(1)}><Icon name="right" /></button>
        </div>
        <div className="sch-view-tools">
          <button type="button" className="sch-btn" onClick={goToday}>오늘</button>
          <div className="sch-toggle" role="group" aria-label="보기 방식">
            <button type="button" className={view === 'month' ? 'chosen' : ''} aria-pressed={view === 'month'} onClick={() => setView('month')}>월</button>
            <button type="button" className={view === 'list' ? 'chosen' : ''} aria-pressed={view === 'list'} onClick={() => setView('list')}>목록</button>
          </div>
        </div>
      </div>

      {/* 스크린 리더가 바뀐 문구를 읽도록 같은 요소를 계속 둡니다. */}
      <p className="sch-status" role="status">{loading ? '일정을 불러오고 있어요.' : ''}</p>
      {error ? <LoadError error={error} onRetry={retry} /> : view === 'month' ? renderMonth() : renderList()}
    </section>
  );
}

function Upcoming({ todayKey }) {
  const { data, error, loading, reload } = useApi(schedulePath(todayKey, addDays(todayKey, UPCOMING_DAYS)));
  const areaRef = useRef(null);
  const upcoming = toViewEvents(data?.events).filter(event => event.kind !== 'start' && event.date >= todayKey);
  const unknownSchedules = data?.unknownSchedules ?? [];

  function retry() {
    reload();
    areaRef.current?.focus();
  }

  function renderUpcoming() {
    if (loading) return <p className="sch-empty" role="status">일정을 불러오고 있어요.</p>;
    if (error) return <LoadError error={error} onRetry={retry} />;
    if (!upcoming.length) return <p className="sch-empty">다가오는 일정이 없어요. {SCOPE_HINT}</p>;
    return (
      <ul className="sch-upcoming">
        {upcoming.map(event => (
          <li key={event.key}>
            <span className={`sch-dday ${urgency(event.date, todayKey)}`}>{dDay(event.date, todayKey)}</span>
            <div>
              <b><PolicyLink policyId={event.policyId}>{event.title}</PolicyLink></b>
              <small>{shortDate(event.date)}{event.time && ` ${event.time}`}</small>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <section className="sch-card" ref={areaRef} tabIndex={-1}>
        <h3>다가오는 일정 (3개월 이내)</h3>
        {renderUpcoming()}
      </section>
      {unknownSchedules.length > 0 && (
        <section className="sch-card">
          <h3>날짜가 정해지지 않은 일정</h3>
          <ul className="sch-upcoming">
            {unknownSchedules.map((schedule, index) => (
              <li key={`${schedule.policyId}|${index}`}>
                <div>
                  <b><PolicyLink policyId={schedule.policyId}>{schedule.policyName}</PolicyLink></b>
                  <small>{schedule.text}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function ScheduleScreen({ isLoggedIn }) {
  const todayKey = koreaTodayKey();

  return (
    <SiteLayout>
      <div className="sl-wrap sch sch-api">
        <Breadcrumb items={[['신청 일정']]} />
        <div className="sch-title-row">
          <div><h1>신청 일정</h1><p>관심 정책의 시작일과 마감일을 한눈에 봐요. 마감이 여러 개인 정책은 각각 표시해요.</p></div>
          <Link className="sch-btn sch-btn-lg" to="/mypage?tab=notifications"><Icon name="settings" size={18} />알림 설정</Link>
        </div>

        {isLoggedIn ? (
          <div className="sch-layout">
            <Calendar todayKey={todayKey} />
            <aside className="sch-side">
              <Upcoming todayKey={todayKey} />
              <section className="sch-card sch-legend-card">
                <h3>표시</h3>
                <ul className="sch-legend">{legendTypes.map(type => <li key={type}><span className={`sch-dot ${type}`} />{typeNames[type]}</li>)}</ul>
              </section>
            </aside>
          </div>
        ) : <LoginNotice />}

        <SatisfactionSurvey updated="확인 필요" />
      </div>
    </SiteLayout>
  );
}

// 계정이 바뀌면 앞사람의 일정이 남지 않도록 화면을 새로 만듭니다.
export default function ApiSchedule() {
  const user = useUser();
  return <ScheduleScreen key={user?.userId ?? 'guest'} isLoggedIn={!!user} />;
}
