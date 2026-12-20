import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './BenefitsPage.css';

const paths = {
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-5"/></>,
  cap: <><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c4 3 8 3 12 0v-5M22 9v7"/></>,
  home: <><path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/></>,
  bank: <><path d="m2 9 10-6 10 6H2ZM3 21h18M5 18h14M6 10v7m6-7v7m6-7v7"/></>,
  heart: <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z"/>,
  coin: <><path d="M4 9c0-3 3-5 7-5 5 0 9 3 9 7v5h-3l-1 4h-3l-1-3H8l-1 3H4l-1-6-2-2 3-3Z"/><path d="M9 8h5m3 3h.1"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  spark: <><path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z"/><path d="m20 2 .8 2.2L23 5l-2.2.8L20 8l-.8-2.2L17 5l2.2-.8L20 2Z"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8"/></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/></>,
  down: <path d="m6 9 6 6 6-6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
};

function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const statuses = ['신청 가능성 높음', '확인 필요', '마감 임박', '중복 확인', '일부 조건 미충족'];
const categories = ['전체', '장학금', '주거', '생활·금융', '일자리', '건강'];
const types = ['현금·장학금', '바우처·이용권', '대출·금융', '상담·서비스'];
const periods = ['지금 신청 가능', '7일 이내 마감', '신청 예정'];
const categoryIcons = { '장학금': 'cap', '주거': 'home', '생활·금융': 'bank', '건강': 'heart', '일자리': 'coin' };

// 디자인 확인용 예시입니다. 날짜와 판정은 실제 정책 정보가 아닙니다.
const benefits = [
  ['국가장학금 (2027-1학기 1차)', '장학금', 1, '학자금 지원구간을 아직 몰라요', 33, '한국장학재단', '현금·장학금'],
  ['청년 월세 지원 (예시)', '주거', 0, '나이 · 소득 · 독립 거주 조건 충족', 8, '복지로', '현금·장학금'],
  ['청년 교통비 환급 (예시)', '생활·금융', 2, '나이 · 거주지 요건 충족', 5, '정부24', '현금·장학금'],
  ['청년 마음건강 바우처 (예시)', '건강', 0, '나이 조건 충족 · 소득 구간', 26, '복지로', '바우처·이용권'],
  ['지역 인재 장학금 (예시)', '장학금', 1, '거주 기간 조건 확인이 필요해요', 46, '한국장학재단', '현금·장학금'],
  ['청년 자산형성 통장 (예시)', '생활·금융', 3, '비슷한 지원과 중복 수혜 확인 필요', 19, '정부24', '대출·금융'],
  ['청년 취업 지원', '일자리', 0, '연령과 취업 상태 조건 충족', 12, '고용24', '상담·서비스'],
  ['대학생 생활비 지원', '장학금', 0, '재학 조건 충족', 21, '한국장학재단', '현금·장학금'],
  ['청년 주거 상담', '주거', 0, '거주지 조건 충족', 30, '복지로', '상담·서비스'],
  ['청년 금융 상담', '생활·금융', 0, '연령 조건 충족', 18, '정부24', '상담·서비스'],
  ['취업 준비 바우처', '일자리', 0, '취업 준비 조건 충족', 15, '고용24', '바우처·이용권'],
  ['청년 건강 지원', '건강', 0, '연령 조건 충족', 24, '복지로', '바우처·이용권'],
  ['학업 지원 장학금', '장학금', 0, '학업 조건 충족', 2, '한국장학재단', '현금·장학금'],
  ['청년 주거비 지원', '주거', 2, '거주 조건 충족', 6, '정부24', '현금·장학금'],
  ['대학생 지원금', '장학금', 1, '소득 구간 확인 필요', 4, '한국장학재단', '현금·장학금'],
  ['청년 취업 상담', '일자리', 1, '취업 상태 확인 필요', 20, '고용24', '상담·서비스'],
  ['청년 주거 바우처', '주거', 1, '거주 기간 확인 필요', 32, '복지로', '바우처·이용권'],
  ['청년 금융 지원', '생활·금융', 2, '신청 기간 확인 필요', 3, '정부24', '대출·금융'],
  ['지역 교육 지원', '장학금', 1, '학적 확인 필요', 29, '한국장학재단', '현금·장학금'],
  ['청년 진로 지원', '일자리', 3, '참여 조건 확인 필요', 31, '고용24', '상담·서비스'],
  ['지역 주거 지원', '주거', 4, '거주지 조건 미충족', 25, '정부24', '현금·장학금'],
  ['청년 건강 상담', '건강', 4, '일부 연령 조건 미충족', 26, '복지로', '상담·서비스'],
  ['지역 장학 지원', '장학금', 4, '재학 조건 미충족', 27, '한국장학재단', '현금·장학금'],
  ['청년 금융 바우처', '생활·금융', 4, '지원 조건 미충족', 28, '정부24', '바우처·이용권'],
  ['청년 취업 프로그램', '일자리', 4, '참여 조건 미충족', -3, '고용24', '상담·서비스'],
  ['지역 건강 바우처', '건강', 4, '거주 조건 미충족', -4, '복지로', '바우처·이용권'],
  ['대학생 지원 예정', '장학금', 0, '신청 시작 예정', -1, '한국장학재단', '현금·장학금'],
  ['청년 주거 지원 예정', '주거', 0, '신청 시작 예정', -2, '복지로', '현금·장학금'],
  ['청년 진로 상담 예정', '일자리', 0, '신청 시작 예정', -3, '고용24', '상담·서비스'],
].map(([title, category, status, description, days, agency, type], index) => ({ id: index + 1, title, category, status, description, days, agency, type }));

function matchesPeriod(item, period) {
  return period === periods[0] ? item.days >= 0 : period === periods[1] ? item.days >= 0 && item.days <= 7 : item.days < 0;
}

function BenefitsPage() {
  const [selected, setSelected] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedPeriods, setSelectedPeriods] = useState([]);
  const [category, setCategory] = useState('전체');
  const [sort, setSort] = useState('추천순');
  const [limit, setLimit] = useState(6);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [answer, setAnswer] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [dialog, setDialog] = useState('');
  const [large, setLarge] = useState(false);
  const [banner, setBanner] = useState(true);
  const [menu, setMenu] = useState(false);

  function toggle(value, setter) {
    setter(previous => previous.includes(value)
      ? previous.filter(item => item !== value)
      : [...previous, value]);
    setLimit(6);
  }
  function reset() {
    setSelected([]); setSelectedTypes([]); setSelectedPeriods([]);
    setCategory('전체'); setQuery(''); setSearch(''); setLimit(6); setSort('추천순');
  }
  const eligible = benefits.filter(item => item.status !== 4 && item.days >= 0);
  const results = useMemo(() => {
    const list = benefits.filter(item =>
      (selected.length ? selected.includes(item.status) : item.status !== 4) &&
      (!selectedTypes.length || selectedTypes.includes(item.type)) &&
      (selectedPeriods.length ? selectedPeriods.some(period => matchesPeriod(item, period)) : item.days >= 0 || item.status === 4) &&
      (category === '전체' || item.category === category) &&
      (!search || `${item.title} ${item.category} ${item.agency}`.toLowerCase().includes(search.toLowerCase()))
    );
    return sort === '마감 임박순' ? list.sort((a, b) => a.days - b.days) : list;
  }, [selected, selectedTypes, selectedPeriods, category, search, sort]);

  const nav = [['맞춤 혜택', '/benefits'], ['장학금', '/benefits'], ['전체 정책', '/benefits'], ['소득 계산', '/income-analysis'], ['신청 일정', '/application-schedule']];

  // 장학금 메뉴의 주소로 들어왔을 때도 카테고리를 선택합니다.
  function openCategory(name) { setCategory(name); setLimit(6); }

  return <main className={`benefits-page${large ? ' bp-large' : ''}`}>
    <header className="bp-header">
      {banner && <div className="bp-announcement"><Icon name="cap" size={17}/><span>2027학년도 1학기 국가장학금 1차 신청 중　<strong>~ 2027.1.7(목) 18:00까지</strong></span><button onClick={() => setBanner(false)} aria-label="안내 닫기"><Icon name="close" size={15}/></button></div>}
      <div className="bp-audience"><div className="bp-wide bp-audience-inner">
        <div>{['혜택나침반', '대학생', '취업준비생', '사회초년생', '신혼부부', '중장년'].map((name, i) => <button key={name} className={i === 0 ? 'chosen' : ''} onClick={() => i === 0 ? openCategory('전체') : setDialog(name)}>{name}</button>)}</div>
        <div className="bp-account"><button onClick={() => setDialog('김민지님')}>김민지님</button><button onClick={() => setDialog('로그아웃')}>로그아웃</button><button onClick={() => setDialog('알림 설정')}>알림 설정</button><button onClick={() => setDialog('고객센터')}>고객센터</button></div>
      </div></div>
      <div className="bp-wide bp-search-row">
        <Link className="bp-brand" to="/benefits"><span><Icon name="shield" size={19}/></span>혜택나침반</Link>
        <form className="bp-search" onSubmit={event => { event.preventDefault(); setSearch(query.trim()); setLimit(6); }}>
          <select aria-label="검색 범위" defaultValue="통합검색"><option>통합검색</option></select>
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="‘청년 월세’처럼 정책 이름이나 내 상황으로 찾아보세요" aria-label="혜택 검색"/>
          <button aria-label="검색"><Icon name="search" size={19}/></button>
        </form>
        <button className="bp-ai" onClick={() => setDialog('AI 용어 풀이')}><Icon name="spark" size={20}/><span>AI 용어 풀이</span></button>
        <div className="bp-user-actions"><button className="bp-heart" aria-label="저장한 혜택" onClick={() => setDialog('저장한 혜택')}><Icon name="heart" size={24}/><i>4</i></button><button className="bp-avatar" aria-label="내 정보" onClick={() => setDialog('내 정보')}><Icon name="user" size={21}/></button></div>
      </div>
      <div className="bp-nav-wrap"><nav className="bp-wide bp-nav">
        <button className="bp-menu" aria-label="전체 메뉴" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="menu" size={19}/></button>
        {nav.map(([name, url], i) => i === 1 ? <button key={name} onClick={() => openCategory('장학금')}>{name}</button> : i > 2 ? <button key={name} onClick={() => setDialog(name)}>{name}</button> : <Link key={name} className={i === 0 ? 'current' : ''} to={url} onClick={() => openCategory('전체')}>{name}</Link>)}
        <button onClick={() => setDialog('혜택 비교')}>혜택 비교</button><button onClick={() => setDialog('놓친 혜택')}>놓친 혜택</button>
        <div className="bp-nav-extra"><button onClick={() => setSort('마감 임박순')}>이번 주 마감</button><button onClick={() => setSort('추천순')}>새로 나온 정책</button><button onClick={() => setLarge(!large)}>Aa 글자 크기 <Icon name="down" size={13}/></button></div>
        {menu && <div className="bp-menu-panel">{nav.filter(([, url]) => !url.includes('?')).map(([name, url]) => <Link key={name} to={url} onClick={() => setMenu(false)}>{name}</Link>)}</div>}
      </nav></div>
    </header>

    <section className="bp-intro"><div className="bp-wide">
      <div className="bp-crumb">홈 › 맞춤 혜택</div>
      <div className="bp-title-row"><div><h1>김민지님께 맞는 혜택 {eligible.length}개 <small>예시 데이터</small></h1><p>2026.12.05 기준 · 입력한 정보 7개 항목과 각 정책의 공개된 지원 조건을 비교했어요</p></div><button className="bp-outline" onClick={() => setDialog('내 상황 수정')}><Icon name="user" size={15}/> 내 상황 수정</button></div>
      <div className="bp-summary">{statuses.slice(0, 4).map((status, i) => <button key={status} className={`bp-summary-card bp-status-${i}`} onClick={() => { setSelected([i]); setCategory('전체'); setSelectedTypes([]); setSelectedPeriods([]); setLimit(6); }}>
        <span className="bp-dot"><i/></span><span><b>{status}　<em>{eligible.filter(item => item.status === i).length}개</em></b><small>{['공개 조건을 모두 충족해요', '서류·기관 확인이 필요해요', '7일 안에 신청이 끝나요', '함께 받을 수 없을 수 있어요'][i]}</small></span>
      </button>)}</div>
      <p className="bp-disclaimer"><Icon name="info" size={15}/> ‘신청 가능성’은 공개된 조건과 입력 정보를 비교한 결과예요. 실제 지원 여부는 신청 후 각 기관의 심사로 확정돼요.</p>
    </div></section>

    <section className="bp-body"><div className="bp-wide bp-layout">
      <aside className="bp-sidebar"><div className="bp-filter-title"><b>필터</b><button onClick={reset}>초기화</button></div>
        {[[ '판정 상태', statuses.map((label, i) => [i, label, (i === 4 ? benefits : eligible).filter(item => item.status === i).length]), selected, setSelected ],
          [ '지원 형태', types.map(type => [type, type, eligible.filter(item => item.type === type).length]), selectedTypes, setSelectedTypes ],
          [ '신청 기간', periods.map(period => [period, period, benefits.filter(item => item.status !== 4 && matchesPeriod(item, period)).length]), selectedPeriods, setSelectedPeriods ]].map(([title, options, values, setter]) =>
          <details key={title} open><summary>{title}<Icon name="down" size={15}/></summary><div>{options.map(([value, label, count]) => <label key={value} className="bp-check"><input type="checkbox" checked={values.includes(value)} onChange={() => toggle(value, setter)}/><span>{label}</span><small>{count}</small></label>)}</div></details>)}
        <div className="bp-alert-box"><b>새 혜택이 생기면 알려드릴까요?</b><p>조건이 맞는 정책이 새로 올라오거나 마감이 다가오면 알림을 보내요.</p><button className="bp-outline" onClick={() => setDialog('알림 설정')}>알림 설정</button></div>
      </aside>
      <div className="bp-results">
        <div className="bp-question"><span className="bp-spark"><Icon name="spark" size={19}/></span><div><b>{answer ? '답변을 저장했어요' : '한 가지만 더 답하면 ‘확인 필요’ 3개를 다시 판정할 수 있어요'}</b><p>{answer ? `선택한 답변: ${answer} · 예시 화면입니다.` : '지금 사는 집의 월세 계약을 본인 이름으로 했나요?'}</p></div><div className="bp-answers">{['예', '아니요', '잘 모르겠어요'].map(value => <button key={value} className={answer === value ? 'chosen' : ''} onClick={() => setAnswer(value)}>{value}</button>)}</div></div>
        <div className="bp-toolbar"><div className="bp-chips">{categories.map(name => <button key={name} className={category === name ? 'chosen' : ''} onClick={() => openCategory(name)}>{name} <span>{name === '전체' ? eligible.length : eligible.filter(item => item.category === name).length}</span></button>)}</div>
          <select aria-label="정렬" value={sort} onChange={event => setSort(event.target.value)}><option>추천순</option><option>마감 임박순</option></select></div>
        <div className="bp-grid">{results.slice(0, limit).map(item => <article key={item.id} className={`bp-card bp-status-${item.status}`}>
          <div className={`bp-card-head bp-color-${(item.id - 1) % 6}`}><div className="bp-card-line"><span className="bp-card-icon"><Icon name={categoryIcons[item.category]} size={22}/></span><span className="bp-tag">{item.category} · {item.agency === '복지로' ? '지자체' : item.agency}</span></div><span className="bp-badge">●　{item.status === 1 ? '추가 정보 확인 필요' : item.status === 3 ? '중복 수혜 확인 필요' : statuses[item.status]}</span></div>
          <div className="bp-card-body"><h3>{item.title}</h3><p>{item.description}</p><div className="bp-meta"><Icon name="calendar" size={14}/> {item.days < 0 ? '신청 예정' : `~ ${new Date(Date.UTC(2026, 11, 5 + item.days)).toISOString().slice(0, 10).replaceAll('-', '.')} · D-${item.days}`}</div><small>{item.agency} · 2026.12.05 확인</small></div>
        </article>)}</div>
        {!results.length && <p className="bp-empty">조건에 맞는 혜택이 없어요. 필터를 초기화해 보세요.</p>}
        <div className="bp-excluded"><span className="bp-tag">일부 조건 미충족 6개</span><p>나이·거주지 등 1~2개 조건이 맞지 않는 정책이에요. 상황이 바뀌면 받을 수 있는지 미리 볼 수 있어요.</p><button onClick={() => setExpanded(!expanded)}>{expanded ? '접기' : '펼치기'} <Icon name="down" size={14}/></button></div>
        {expanded && <div className="bp-excluded-list">{benefits.filter(item => item.status === 4).map(item => <p key={item.id}><b>{item.title}</b> · {item.description}</p>)}</div>}
        {limit < results.length && <div className="bp-more"><button className="bp-outline" onClick={() => setLimit(value => value + 6)}>혜택 더 보기 ({results.length - limit}개 남음)</button></div>}
      </div>
      <div className="bp-source"><Icon name="shield" size={20}/><div><b>정책 정보는 정부24, 복지로, 온통청년, 한국장학재단의 공공데이터를 바탕으로 안내해요. (최종 갱신 2026.12.05)</b><p>안내 결과는 신청 가능성이에요. 최종 지원 여부는 담당 기관의 심사로 결정됩니다. 현재 화면은 예시 데이터입니다.</p></div></div>
    </div></section>
    <footer className="bp-footer"><div className="bp-wide"><div className="bp-footer-row"><span className="bp-brand"><span><Icon name="shield" size={18}/></span>혜택나침반</span><div>{['개인정보처리방침', '이용약관', '접근성 정책', '데이터 출처 안내', '오류 신고'].map(name => <button key={name} onClick={() => setDialog(name)}>{name}</button>)}</div></div><p>혜택나침반은 공공데이터를 활용해 복지·장학금 정보를 안내하는 서비스예요. 실제 신청은 각 기관의 공식 사이트에서 진행합니다.</p><small>© 2026 혜택나침반</small></div></footer>
    {dialog && <div className="bp-overlay" onClick={() => setDialog('')}><section role="dialog" aria-modal="true" aria-label={dialog} onClick={event => event.stopPropagation()}><h2>{dialog}</h2><p>이 기능은 서비스 연결 후 제공됩니다.</p><button className="bp-outline" onClick={() => setDialog('')}>닫기</button></section></div>}
  </main>;
}

export default BenefitsPage;
