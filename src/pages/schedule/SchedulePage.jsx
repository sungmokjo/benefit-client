import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { scheduleEvents, eventTypes } from './schedulePageData.js';
import './SchedulePage.css';

const paths = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  bellRing: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0M2 6.5A9 9 0 0 1 4.5 3M22 6.5A9 9 0 0 0 19.5 3" /></>,
  brand: <><circle cx="10.5" cy="11.5" r="6" /><path d="m15 16 5 5" /><path d="m18 2 .7 1.8L20.5 4.5l-1.8.7L18 7l-.7-1.8-1.8-.7 1.8-.7L18 2Z" /></>,
  bellOff: <><path d="M8.7 3A6 6 0 0 1 18 8c0 2.8.5 4.6 1.1 5.8M17 17H3s3-1 3-8c0-.6.1-1.2.3-1.8" /><path d="M10 20a2 2 0 0 0 4 0M3 3l18 18" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></>,
  home: <><path d="m3 10 9-7 9 7v10H3Z" /><path d="M9 20v-7h6v7" /></>,
};

function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const ratings = ['매우 만족', '만족', '보통', '불만족', '매우 불만족'];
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
  const [rating, setRating] = useState('만족');
  const [opinion, setOpinion] = useState('');
  const [surveySent, setSurveySent] = useState(false);

  function submitSurvey(event) {
    event.preventDefault();
    setSurveySent(true);
    setOpinion('');
  }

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
      <div className="sp-util"><div className="sp-wide sp-util-inner">
        <span>공공데이터로 모든 복지·장학금 정보를 내 상황에 맞춰 안내해요</span>
        <div className="sp-account"><b>이지원님</b><button onClick={() => setDialog('로그아웃')}>로그아웃</button><button onClick={() => setDialog('마이페이지')}>마이페이지</button><button onClick={() => setDialog('고객센터')}>고객센터</button></div>
      </div></div>
      <div className="sp-wide sp-main-row">
        <Link className="sp-brand" to="/benefits"><span><Icon name="brand" size={24} /></span><div>혜택바로<small>맞춤형 복지·장학금 통합 안내</small></div></Link>
        <nav className="sp-nav" aria-label="주 메뉴">
          {nav.map(([name, url]) => url
            ? <Link key={name} to={url} className={url === '/application-schedule' ? 'current' : ''} aria-current={url === '/application-schedule' ? 'page' : undefined}>{name}</Link>
            : <button key={name} onClick={() => setDialog(name)}>{name}</button>)}
        </nav>
        <div className="sp-user-actions">
          <button className="sp-bell" onClick={() => setDialog('알림')}><Icon name="bell" size={21} /><i>3</i><small>알림</small></button>
          <button onClick={() => setDialog('검색')}><Icon name="search" size={21} /><small>검색</small></button>
          <button onClick={() => setDialog('전체메뉴')}><Icon name="menu" size={21} /><small>전체메뉴</small></button>
        </div>
      </div>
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
            <button className={`sp-notify${event.notify ? ' on' : ''}`} aria-pressed={event.notify} aria-label={`${event.title} 알림 ${event.notify ? '끄기' : '켜기'}`} onClick={() => toggleNotify(event.id)}><Icon name={event.notify ? 'bellRing' : 'bellOff'} size={18} /></button>
          </li>)}</ul> : <p className="sp-empty">다가오는 일정이 없어요.</p>}
        </div>
        <div className="sp-side-card">
          <h3>표시</h3>
          <ul className="sp-legend">{Object.entries(eventTypes).map(([type, label]) => <li key={type}><span className={`sp-dot ${type}`} />{label}</li>)}</ul>
        </div>
      </aside>
    </section>

    <section className="sp-wide sp-survey-wrap">
      <form className="sp-survey" onSubmit={submitSurvey}>
        <div className="sp-survey-head">
          <div><h3>이 페이지에서 제공하는 정보에 만족하셨나요?</h3><p>보내 주신 의견은 서비스 개선에만 써요.</p></div>
          <div className="sp-rating" role="radiogroup" aria-label="만족도">{ratings.map(label => <label key={label}><input type="radio" name="rating" value={label} checked={rating === label} onChange={() => setRating(label)} />{label}</label>)}</div>
        </div>
        <div className="sp-survey-row">
          <input value={opinion} onChange={event => setOpinion(event.target.value)} placeholder="의견을 남겨 주세요 (선택)" aria-label="의견" />
          <button className="sp-primary" type="submit">평가하기</button>
        </div>
        <small>{surveySent ? '평가해 주셔서 고마워요. (예시 화면이라 저장되지 않아요)' : '정보 제공: 혜택바로 운영팀 · 최종 수정일 2026.12.19'}</small>
      </form>
    </section>

    <footer className="sp-footer">
      <div className="sp-wide">
        <div className="sp-footer-links">{['개인정보 처리방침', '이용약관', '접근성 정책', '데이터 출처 안내', '공지사항', '고객센터'].map((name, i) => <button key={name} className={i === 0 ? 'strong' : ''} onClick={() => setDialog(name)}>{name}</button>)}</div>
        <div className="sp-footer-brand"><span><Icon name="brand" size={16} /></span><b>혜택바로</b><small>학생 프로젝트 · 공공기관이 운영하는 누리집이 아니에요</small></div>
        <p>고객센터 1:1 문의 (평일 09:00~18:00) · 답변은 알림함과 이메일로 드려요</p>
        <p>정책 정보 출처: 공공데이터포털 오픈API(행정안전부, 한국사회보장정보원, 한국고용정보원, 한국장학재단) · 기준중위소득: 보건복지부 고시</p>
        <p>신청 가능성은 입력한 정보로 계산한 참고 결과이며, 최종 지원 여부는 담당 기관 심사로 결정됩니다.</p>
        <small>© 2026 혜택바로</small>
      </div>
    </footer>

    {dialog && <div className="sp-overlay" onClick={() => setDialog('')}><section role="dialog" aria-modal="true" aria-label={dialog} onClick={event => event.stopPropagation()}>
      <h2>{dialog}</h2><p>이 기능은 서비스 연결 후 제공됩니다.</p><button className="sp-outline" onClick={() => setDialog('')}>닫기</button>
    </section></div>}
  </main>;
}

export default SchedulePage;
