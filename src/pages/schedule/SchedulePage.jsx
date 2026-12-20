import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { scheduleEvents, eventTypes } from './schedulePageData.js';
import './SchedulePage.css';

const paths = {
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-5" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  heart: <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  bellOff: <><path d="M8.7 3A6 6 0 0 1 18 8c0 2.8.5 4.6 1.1 5.8M17 17H3s3-1 3-8c0-.6.1-1.2.3-1.8" /><path d="M10 20a2 2 0 0 0 4 0M3 3l18 18" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-5 3-8 8-8s8 3 8 8" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></>,
  headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>,
  home: <><path d="m3 10 9-7 9 7v10H3Z" /><path d="M9 20v-7h6v7" /></>,
  cap: <><path d="m2 9 10-5 10 5-10 5L2 9Z" /><path d="M6 11v5c4 3 8 3 12 0v-5" /></>,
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
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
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
    return diff <= 7 ? 'urgent' : 'normal';
  }

  const selectedEvents = selectedKey ? byDate[selectedKey] || [] : [];
  const nav = [['맞춤 혜택', '/benefits'], ['전체 정책'], ['소득 분석', '/income-analysis'], ['신청 일정', '/application-schedule'], ['혜택 비교'], ['놓친 혜택']];

  return <main className="schedule-page">
    <header className="sp-header">
      <div className="sp-announcement"><Icon name="cap" size={16} /><span>2027학년도 1학기 국가장학금 1차 신청 중 <strong>~ 2027.1.7(목) 18:00까지</strong></span></div>
      <div className="sp-audience"><div className="sp-wide sp-audience-inner">
        <div>{['혜택나침반', '대학생', '취업준비생', '사회초년생', '신혼부부', '중장년'].map((name, i) => <button key={name} className={i === 0 ? 'chosen' : ''} onClick={() => i !== 0 && setDialog(name)}>{name}</button>)}</div>
        <div className="sp-account"><button onClick={() => setDialog('내 정보')}>이지원님</button><button onClick={() => setDialog('로그아웃')}>로그아웃</button><button onClick={() => setDialog('고객센터')}>고객센터</button></div>
      </div></div>
      <div className="sp-wide sp-search-row">
        <Link className="sp-brand" to="/benefits"><span><Icon name="shield" size={19} /></span><div>혜택나침반<small>맞춤형 복지·장학금 통합 플랫폼</small></div></Link>
        <form className="sp-search" onSubmit={event => { event.preventDefault(); setDialog('통합검색'); }}>
          <select aria-label="검색 범위" defaultValue="통합검색"><option>통합검색</option></select>
          <input placeholder="어떤 혜택을 찾으세요? 예: 국가장학금, 청년 월세" aria-label="혜택 검색" />
          <button aria-label="검색"><Icon name="search" size={18} /></button>
        </form>
        <div className="sp-user-actions">
          <button onClick={() => setDialog('관심 정책')}><Icon name="heart" size={22} /><small>관심 정책</small></button>
          <button className="sp-bell" onClick={() => setDialog('알림')}><Icon name="bell" size={22} /><i>3</i><small>알림</small></button>
          <button className="sp-avatar" aria-label="내 정보" onClick={() => setDialog('내 정보')}><Icon name="user" size={20} /></button>
        </div>
      </div>
      <div className="sp-nav-wrap"><nav className="sp-wide sp-nav">
        <button className="sp-menu" aria-label="전체 메뉴" onClick={() => setDialog('전체 메뉴')}><Icon name="menu" size={18} /></button>
        {nav.map(([name, url]) => url
          ? <Link key={name} to={url} className={url === '/application-schedule' ? 'current' : ''}>{name}</Link>
          : <button key={name} onClick={() => setDialog(name)}>{name}</button>)}
        <div className="sp-nav-extra"><button onClick={() => setDialog('공지사항')}>공지사항</button><button onClick={() => setDialog('고객센터')}>고객센터</button></div>
      </nav></div>
    </header>

    <section className="sp-wide sp-intro">
      <div className="sp-crumb"><Icon name="home" size={13} /> › 신청 일정</div>
      <div className="sp-title-row">
        <div><h1>신청 일정</h1><p>관심 정책의 시작일과 마감일을 한눈에 봐요. 마감이 여러 개인 정책은 각각 표시돼요.</p></div>
        <button className="sp-outline" onClick={() => setDialog('알림 설정')}><Icon name="gear" size={15} /> 알림 설정</button>
      </div>
    </section>

    <section className="sp-wide sp-layout">
      <div className="sp-calendar-card">
        <div className="sp-cal-toolbar">
          <div className="sp-month-nav">
            <button className="sp-round" aria-label="이전 달" onClick={() => moveMonth(-1)}><Icon name="left" size={16} /></button>
            <h2>{cursor.year}년 {cursor.month + 1}월</h2>
            <button className="sp-round" aria-label="다음 달" onClick={() => moveMonth(1)}><Icon name="right" size={16} /></button>
          </div>
          <div className="sp-view-tools">
            <button className="sp-today" onClick={goToday}>오늘</button>
            <div className="sp-toggle" role="group" aria-label="보기 방식">
              <button className={view === 'month' ? 'chosen' : ''} aria-pressed={view === 'month'} onClick={() => setView('month')}>월</button>
              <button className={view === 'list' ? 'chosen' : ''} aria-pressed={view === 'list'} onClick={() => setView('list')}>목록</button>
            </div>
          </div>
        </div>

        {view === 'month' ? <>
          <div className="sp-grid sp-weekdays">{weekdays.map((name, i) => <div key={name} className={i === 0 ? 'sun' : ''}>{name}</div>)}</div>
          <div className="sp-grid sp-days">
            {days.map(date => {
              const key = toKey(date);
              const outside = date.getMonth() !== cursor.month;
              const list = byDate[key] || [];
              const classes = ['sp-day', outside && 'outside', date.getDay() === 0 && 'sun', key === todayKey && 'today', key === selectedKey && 'selected'].filter(Boolean).join(' ');
              return <button key={key} className={classes} onClick={() => setSelectedKey(key === selectedKey ? null : key)} aria-label={`${date.getMonth() + 1}월 ${date.getDate()}일${list.length ? `, 일정 ${list.length}개` : ''}`}>
                <span className="sp-date">{date.getDate()}</span>
                {list.map(event => <span key={event.id} className={`sp-chip ${event.type}`}>{event.short}</span>)}
              </button>;
            })}
          </div>
          {selectedKey && <div className="sp-day-detail">
            <b>{shortDate(selectedKey)} 일정</b>
            {selectedEvents.length
              ? <ul>{selectedEvents.map(event => <li key={event.id}><span className={`sp-dot ${event.type}`} />{event.title}{event.time && ` · ${event.time}`} <small>{event.agency}</small></li>)}</ul>
              : <p>이 날은 등록된 일정이 없어요.</p>}
          </div>}
        </> : <div className="sp-list">
          {monthEvents.length ? monthEvents.map(event => <div key={event.id} className="sp-list-row">
            <span className="sp-list-date">{shortDate(event.date)}</span>
            <span className={`sp-chip ${event.type}`}>{eventTypes[event.type]}</span>
            <span className="sp-list-title">{event.title}{event.time && <small> · {event.time}</small>}</span>
            <small className="sp-list-agency">{event.agency}</small>
          </div>) : <p className="sp-empty">이번 달에는 등록된 일정이 없어요.</p>}
        </div>}
      </div>

      <aside className="sp-side">
        <div className="sp-side-card">
          <h3>다가오는 일정</h3>
          {upcoming.length ? <ul className="sp-upcoming">{upcoming.map(event => <li key={event.id}>
            <span className={`sp-dday ${urgency(event.date)}`}>{dDay(event.date)}</span>
            <div><b>{event.title}</b><small>{shortDate(event.date)}{event.time && ` ${event.time}`}</small></div>
            <button className={`sp-notify${event.notify ? ' on' : ''}`} aria-pressed={event.notify} aria-label={`${event.title} 알림 ${event.notify ? '끄기' : '켜기'}`} onClick={() => toggleNotify(event.id)}><Icon name={event.notify ? 'bell' : 'bellOff'} size={17} /></button>
          </li>)}</ul> : <p className="sp-empty">다가오는 일정이 없어요.</p>}
        </div>
        <div className="sp-side-card">
          <h3>표시</h3>
          <ul className="sp-legend">{Object.entries(eventTypes).map(([type, label]) => <li key={type}><span className={`sp-dot ${type}`} />{label}</li>)}</ul>
        </div>
        <p className="sp-note">현재 화면은 예시 데이터예요. 정확한 일정은 각 기관 공고를 확인해 주세요.</p>
      </aside>
    </section>

    <footer className="sp-footer">
      <div className="sp-wide sp-help">
        <div><Icon name="headset" size={20} /><b>고객센터</b><small>1:1 문의 · 평일 09:00~18:00</small></div>
        <div><button className="sp-outline" onClick={() => setDialog('자주 묻는 질문')}>자주 묻는 질문</button><button className="sp-primary" onClick={() => setDialog('1:1 문의하기')}>1:1 문의하기 →</button></div>
      </div>
      <div className="sp-wide sp-footer-body">
        <div className="sp-footer-links">{['이용약관', '개인정보처리방침', '데이터 출처 안내', '오류 신고'].map(name => <button key={name} onClick={() => setDialog(name)}>{name}</button>)}</div>
        <p>혜택나침반 · 맞춤형 복지·장학금 통합 플랫폼. 정책 정보 출처: 공공데이터포털, 복지로, 한국장학재단.</p>
        <p>신청 가능성은 입력한 정보를 바탕으로 한 안내이며, 최종 지원 여부는 각 기관의 심사로 결정돼요.</p>
        <small>© 2026 혜택나침반</small>
      </div>
    </footer>

    {dialog && <div className="sp-overlay" onClick={() => setDialog('')}><section role="dialog" aria-modal="true" aria-label={dialog} onClick={event => event.stopPropagation()}>
      <h2>{dialog}</h2><p>이 기능은 서비스 연결 후 제공됩니다.</p><button className="sp-outline" onClick={() => setDialog('')}>닫기</button>
    </section></div>}
  </main>;
}

export default SchedulePage;
