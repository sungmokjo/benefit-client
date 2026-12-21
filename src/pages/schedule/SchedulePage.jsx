import { useMemo, useState } from 'react';
import SiteLayout, { Breadcrumb, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { BASE_DATE, scheduleEvents, eventTypes } from './schedulePageData.js';
import './SchedulePage.css';

const paths = {
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
};

function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
const DAY = 24 * 60 * 60 * 1000;

function toKey(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function shortDate(key) {
  const date = parseKey(key);
  return `${date.getMonth() + 1}.${date.getDate()}(${weekdays[date.getDay()]})`;
}

// 달력에 보이는 6주(42칸)의 날짜를 만듭니다. 일요일부터 시작합니다.
function buildMonth(year, month) {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

function SchedulePage() {
  // 목업 데이터 기간에 맞춰 기준일을 고정합니다 (schedulePageData.js의 BASE_DATE).
  const today = useMemo(() => parseKey(BASE_DATE), []);
  const todayKey = toKey(today);

  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [view, setView] = useState('month');
  const [events, setEvents] = useState(scheduleEvents);
  const [selectedKey, setSelectedKey] = useState(null);
  const [dialog, setDialog] = useState('');

  const byDate = useMemo(() => {
    const map = {};
    events.forEach(event => { (map[event.date] ||= []).push(event); });
    return map;
  }, [events]);

  const days = useMemo(() => buildMonth(cursor.year, cursor.month), [cursor]);

  const upcoming = useMemo(() => events
    .filter(event => event.type !== 'start' && event.date >= todayKey)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id), [events, todayKey]);

  const monthEvents = useMemo(() => events
    .filter(event => {
      const date = parseKey(event.date);
      return date.getFullYear() === cursor.year && date.getMonth() === cursor.month;
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id), [events, cursor]);

  function moveMonth(step) {
    setCursor(({ year, month }) => {
      const next = new Date(year, month + step, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
    setSelectedKey(null);
  }

  function goToday() {
    setCursor({ year: today.getFullYear(), month: today.getMonth() });
    setSelectedKey(todayKey);
  }

  function toggleNotify(id) {
    setEvents(list => list.map(event => event.id === id ? { ...event, notify: !event.notify } : event));
  }

  function dDay(key) {
    const diff = Math.round((parseKey(key) - today) / DAY);
    return diff === 0 ? 'D-DAY' : diff > 0 ? `D-${diff}` : `D+${-diff}`;
  }

  function urgency(key) {
    const diff = Math.round((parseKey(key) - today) / DAY);
    return diff >= 0 && diff <= 7 ? 'urgent' : 'normal';
  }

  const selectedEvents = selectedKey ? byDate[selectedKey] || [] : [];

  return <SiteLayout>
    <div className="sl-wrap sch">
      <Breadcrumb items={[['신청 일정']]} />
      <div className="sch-title-row">
        <div><h1>신청 일정</h1><p>관심 정책의 시작일과 마감일을 한눈에 봐요. 마감이 여러 개인 정책은 각각 표시돼요.</p></div>
        <button className="sch-outline" onClick={() => setDialog('알림 설정')}>알림 설정</button>
      </div>

      <div className="sch-layout">
        <section className="sch-calendar" aria-label="신청 일정 달력">
          <div className="sch-cal-toolbar">
            <div className="sch-month-nav">
              <button className="sch-square" aria-label="이전 달" onClick={() => moveMonth(-1)}><Icon name="left" size={16} /></button>
              <h2>{cursor.year}년 {cursor.month + 1}월</h2>
              <button className="sch-square" aria-label="다음 달" onClick={() => moveMonth(1)}><Icon name="right" size={16} /></button>
            </div>
            <div className="sch-view-tools">
              <button className="sch-today" onClick={goToday}>오늘</button>
              <div className="sch-toggle" role="group" aria-label="보기 방식">
                <button className={view === 'month' ? 'chosen' : ''} aria-pressed={view === 'month'} onClick={() => setView('month')}>월</button>
                <button className={view === 'list' ? 'chosen' : ''} aria-pressed={view === 'list'} onClick={() => setView('list')}>목록</button>
              </div>
            </div>
          </div>

          {view === 'month' ? <>
            <div className="sch-grid sch-weekdays">{weekdays.map((name, i) => <div key={name} className={i === 0 ? 'sun' : ''}>{name}</div>)}</div>
            <div className="sch-grid sch-days">
              {days.map(date => {
                const key = toKey(date);
                const outside = date.getMonth() !== cursor.month;
                const list = byDate[key] || [];
                const classes = ['sch-day', outside && 'outside', date.getDay() === 0 && 'sun', key === todayKey && 'today', key === selectedKey && 'selected'].filter(Boolean).join(' ');
                return <button key={key} className={classes} onClick={() => setSelectedKey(key === selectedKey ? null : key)} aria-label={`${date.getMonth() + 1}월 ${date.getDate()}일${list.length ? `, 일정 ${list.length}개` : ''}`}>
                  <span className="sch-date">{date.getDate()}</span>
                  {list.map(event => <span key={event.id} className={`sch-chip ${event.type}`} title={event.title}>{event.short}</span>)}
                </button>;
              })}
            </div>
            {selectedKey && <div className="sch-day-detail">
              <b>{shortDate(selectedKey)} 일정</b>
              {selectedEvents.length
                ? <ul>{selectedEvents.map(event => <li key={event.id}><span className={`sch-dot ${event.type}`} />{event.title}{event.time && ` · ${event.time}`} <small>{event.agency}</small></li>)}</ul>
                : <p>이 날은 등록된 일정이 없어요.</p>}
            </div>}
          </> : <div className="sch-list">
            {monthEvents.length ? monthEvents.map(event => <div key={event.id} className="sch-list-row">
              <span className="sch-list-date">{shortDate(event.date)}</span>
              <span className={`sch-label ${event.type}`}>{eventTypes[event.type]}</span>
              <span className="sch-list-title">{event.title}{event.time && <small> · {event.time}</small>}</span>
              <small className="sch-list-agency">{event.agency}</small>
            </div>) : <p className="sch-empty">이번 달에는 등록된 일정이 없어요.</p>}
          </div>}
        </section>

        <aside className="sch-side">
          <section>
            <h3>다가오는 일정</h3>
            {upcoming.length ? <ul className="sch-upcoming">{upcoming.map(event => <li key={event.id}>
              <span className={`sch-dday ${urgency(event.date)}`}>{dDay(event.date)}</span>
              <div><b>{event.title}</b><small>{shortDate(event.date)}{event.time && ` ${event.time}`}</small></div>
              <button className={`sch-notify${event.notify ? ' on' : ''}`} aria-pressed={event.notify} aria-label={`${event.title} 알림 ${event.notify ? '끄기' : '켜기'}`} onClick={() => toggleNotify(event.id)}>{event.notify ? '알림 켬' : '알림 끔'}</button>
            </li>)}</ul> : <p className="sch-empty">다가오는 일정이 없어요.</p>}
          </section>
          <section>
            <h3>표시</h3>
            <ul className="sch-legend">{Object.entries(eventTypes).map(([type, label]) => <li key={type}><span className={`sch-dot ${type}`} />{label}</li>)}</ul>
          </section>
        </aside>
      </div>

      <SatisfactionSurvey />
    </div>

    {dialog && <div className="sch-overlay" onClick={() => setDialog('')}><section role="dialog" aria-modal="true" aria-label={dialog} onClick={event => event.stopPropagation()}>
      <h2>{dialog}</h2><p>이 기능은 서비스 연결 후 제공됩니다.</p><button className="sch-outline" onClick={() => setDialog('')}>닫기</button>
    </section></div>}
  </SiteLayout>;
}

export default SchedulePage;
