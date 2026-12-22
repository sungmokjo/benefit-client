import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteLayout from '../../components/layout/SiteLayout.jsx';
import Icon from '../../components/common/Icon.jsx';
import { useUser } from '../../auth/session.js';
import {
  popularKeywords, startSteps, quickServices, closingThisWeek, peerGroups,
  categories, notices, howWeJudge,
} from './homeData.js';
import './MainPage.css';

// Figma "U01 홈 (비로그인)" (01 사용자 — 홈·로그인·회원가입)

function DdayBadge({ dday }) {
  if (dday === null || dday === undefined) return <span className="hm-dday hm-dday-always">상시</span>;
  return <span className={`hm-dday${dday <= 7 ? ' hm-dday-urgent' : ''}`}>D-{dday}</span>;
}

function PolicyRow({ item }) {
  // 상세 정보가 없는 정책은 전체 정책 화면에서 이름으로 찾게 보내요.
  const to = item.id ? `/benefits/${item.id}` : `/policies?q=${encodeURIComponent(item.title)}`;
  return (
    <li>
      <Link to={to} className="hm-policy">
        <DdayBadge dday={item.dday} />
        <span className="hm-policy-text">
          <b>{item.title}</b>
          <small>{item.org} · {item.summary}</small>
        </span>
        <span className="hm-chip">{item.category}</span>
        <Icon name="chevron" size={16} className="hm-policy-arrow" />
      </Link>
    </li>
  );
}

function Hero({ user }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  function search(event) {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/policies?q=${encodeURIComponent(q)}` : '/policies');
  }

  return (
    <section className="hm-hero">
      <div className="sl-wrap hm-hero-inner">
        <div className="hm-hero-main">
          <h1>복지·장학금, 내 상황에 맞는 것만 찾아드려요</h1>
          <p className="hm-hero-lead">
            정부24·복지로·온통청년·한국장학재단 정책을 한곳에서 찾고, 조건마다 충족 여부와 공고 원문을 확인하세요.
          </p>
          <form className="hm-search" role="search" onSubmit={search}>
            <label htmlFor="hm-search-input" className="hm-hidden">정책 검색</label>
            <Icon name="search" size={20} className="hm-search-icon" />
            <input id="hm-search-input" type="search" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="정책 이름이나 키워드를 입력하세요. 예: 국가장학금, 청년 월세" />
            <button type="submit" className="hm-btn hm-btn-primary">검색</button>
          </form>
          <p className="hm-keywords">
            <span>많이 찾는 검색어</span>
            {popularKeywords.map(word => (
              <Link key={word} to={`/policies?q=${encodeURIComponent(word)}`}>{word}</Link>
            ))}
          </p>
        </div>

        <aside className="hm-start" aria-labelledby="hm-start-title">
          <h2 id="hm-start-title">{user ? `${user.name}님, 맞춤 혜택 찾기` : '처음이라면, 맞춤 혜택 찾기'}</h2>
          <ol>
            {startSteps.map((step, i) => (
              <li key={step.title}>
                <span className="hm-start-num">{i + 1}</span>
                <span>
                  <b>{step.title}</b>
                  <small>{step.desc}</small>
                </span>
              </li>
            ))}
          </ol>
          <Link to={user ? '/situation' : '/register'} className="hm-btn hm-btn-primary hm-btn-block">
            내 상황 입력하고 혜택 찾기
          </Link>
          {user ? (
            <p className="hm-start-foot"><Link to="/benefits">저장한 맞춤 혜택 보기</Link></p>
          ) : (
            <p className="hm-start-foot">이미 가입했나요? <Link to="/login">로그인</Link></p>
          )}
        </aside>
      </div>
    </section>
  );
}

function PeerPolicies() {
  const [groupKey, setGroupKey] = useState(peerGroups[0].key);
  const group = peerGroups.find(g => g.key === groupKey);

  return (
    <section className="hm-section" aria-labelledby="hm-peer-title">
      <div className="hm-section-head">
        <div>
          <h2 id="hm-peer-title">나와 비슷한 사람들이 찾는 정책</h2>
          <p>대상을 고르면 바뀌어요</p>
        </div>
      </div>
      <div className="hm-tabs" role="tablist" aria-label="대상">
        {peerGroups.map(g => (
          <button key={g.key} type="button" role="tab" id={`hm-tab-${g.key}`}
            aria-selected={g.key === groupKey} aria-controls="hm-peer-panel"
            className={g.key === groupKey ? 'is-active' : ''} onClick={() => setGroupKey(g.key)}>
            {g.label}
          </button>
        ))}
      </div>
      <ul className="hm-list" id="hm-peer-panel" role="tabpanel" aria-labelledby={`hm-tab-${groupKey}`}>
        {group.items.map(item => <PolicyRow key={item.title} item={item} />)}
      </ul>
    </section>
  );
}

export default function MainPage() {
  const user = useUser();

  return (
    <SiteLayout>
      <div className="hm">
        <Hero user={user} />

        <div className="sl-wrap hm-content">
          <section className="hm-section" aria-labelledby="hm-quick-title">
            <h2 id="hm-quick-title">자주 찾는 서비스</h2>
            <ul className="hm-quick">
              {quickServices.map(s => (
                <li key={s.label}>
                  <Link to={s.to}>
                    <span className="hm-quick-icon"><Icon name={s.icon} size={24} /></span>
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="hm-two">
            <section className="hm-section" aria-labelledby="hm-closing-title">
              <div className="hm-section-head">
                <div>
                  <h2 id="hm-closing-title">이번 주에 마감돼요</h2>
                  <p>신청 기간이 얼마 남지 않은 정책이에요</p>
                </div>
                <Link to="/application-schedule" className="hm-more">전체보기 <Icon name="chevron" size={13} /></Link>
              </div>
              <ul className="hm-list">
                {closingThisWeek.map(item => <PolicyRow key={item.title} item={item} />)}
              </ul>
              {!user && (
                <p className="hm-login-tip">
                  <Icon name="list" size={16} />
                  <span><Link to="/login">로그인</Link>하고 내 상황을 입력하면, 정책마다 조건을 맞춰 보고 신청 가능성을 알려드려요.</span>
                </p>
              )}
            </section>

            <PeerPolicies />
          </div>


          <section className="hm-section" aria-labelledby="hm-cat-title">
            <h2 id="hm-cat-title">분야별 바로가기</h2>
            <ul className="hm-cats">
              {categories.map(c => (
                <li key={c.label}>
                  <Link to={`/policies?category=${encodeURIComponent(c.label)}`}>
                    <Icon name={c.icon} size={24} />
                    <b>{c.label}</b>
                    <small>{c.count}개</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="hm-two hm-two-bottom">
            <section className="hm-section" aria-labelledby="hm-notice-title">
              <div className="hm-section-head hm-notice-head">
                <h2 id="hm-notice-title">공지사항</h2>
                <Link to="/notices" className="hm-more">전체보기 <Icon name="chevron" size={13} /></Link>
              </div>
              <ul className="hm-notices">
                {notices.map(n => (
                  <li key={n.id}>
                    <time>{n.date}</time>
                    <Link to={`/notices/${n.id}`}>{n.title}</Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="hm-section" aria-labelledby="hm-how-title">
              <h2 id="hm-how-title">혜택바로가 판단하는 방식</h2>
              <ul className="hm-how">
                {howWeJudge.map(h => (
                  <li key={h.title}>
                    <span className={`hm-how-mark hm-how-${h.tone}`}><Icon name={h.mark} size={16} strokeWidth={2.2} /></span>
                    <b>{h.title}</b>
                    <p>{h.desc}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
