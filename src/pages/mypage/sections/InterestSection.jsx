// M03 관심 정책 (NTF-01) — 비교(CMP-01)·중복 수혜 분석(DUP-02)의 대상 선택
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { PageHeader, StatusBadge, DdayBadge, LoadView, ActionError } from "../components/ui.jsx";
import { USE_API, loadInterests, removeFavorite, useLoad } from "../api.js";
import { interestPolicies } from "../mockData.js";
import { MAX_COMPARE } from "../../compare/compareData.js";

const compareUrl = (ids) => `/compare?ids=${ids.map(encodeURIComponent).join(",")}`;

function InterestSection() {
  const navigate = useNavigate();
  const favorites = useLoad(loadInterests, interestPolicies);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState([]);
  const [hint, setHint] = useState("");

  const toggleSelect = (id) => {
    setHint("");
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= MAX_COMPARE ? prev : [...prev, id],
    );
  };

  const remove = async (id) => {
    setError("");
    try {
      if (USE_API) await removeFavorite(id);
    } catch (e) {
      setError(e.message);
      return;
    }
    favorites.setData((prev) => prev.filter((p) => p.id !== id));
    setSelected((prev) => prev.filter((x) => x !== id));
  };

  // 비교 화면에 비교표와 중복 수혜 분석 결과가 함께 있어서 두 버튼이 같은 곳으로 가요
  // 피그마처럼 버튼은 항상 켜 두고, 2개 미만이면 안내만 보여 줘요
  const runWithSelection = () => {
    if (selected.length < 2) setHint("정책을 2개 이상 골라 주세요.");
    else navigate(compareUrl(selected));
  };

  const header = <PageHeader title="관심 정책" crumb="관심 정책" desc="저장한 정책의 마감일과 알림을 관리해요." />;
  if (favorites.status !== "ready") {
    return (
      <>
        {header}
        <LoadView {...favorites} />
      </>
    );
  }
  const list = favorites.data;

  return (
    <>
      {header}
      <ActionError message={error} />

      <div className="mp-toolbar">
        <p className="mp-toolbar-info">{list.length}개 · 마감 임박순</p>
        <div className="mp-toolbar-actions">
          {hint && (
            <span className="mp-hint-text" role="status">
              {hint}
            </span>
          )}
          <button type="button" className="mp-btn mp-btn-gray" onClick={runWithSelection}>
            <Icon name="columns" size={15} />
            선택한 정책 비교 (최대 {MAX_COMPARE}개)
          </button>
          <button type="button" className="mp-btn mp-btn-outline" onClick={runWithSelection}>
            <Icon name="compare" size={15} />
            중복 수혜 분석
          </button>
        </div>
      </div>

      <div className="mp-card mp-table-card">
        <table className="mp-table">
          <thead>
            <tr>
              <th className="mp-col-check" aria-label="선택" />
              <th>정책</th>
              <th>신청 가능성</th>
              <th>마감</th>
              <th>알림</th>
              <th aria-label="관리" />
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className={selected.includes(p.id) ? "is-selected" : ""}>
                <td className="mp-col-check">
                  <input
                    type="checkbox"
                    className="mp-checkbox"
                    checked={selected.includes(p.id)}
                    disabled={p.canCompare === false}
                    onChange={() => toggleSelect(p.id)}
                    aria-label={`${p.name} 선택`}
                  />
                </td>
                <td>
                  <p className="mp-row-title">{p.name}</p>
                  <p className="mp-row-sub">{p.org}</p>
                </td>
                <td>
                  <StatusBadge status={p.status} label={p.statusLabel} />
                </td>
                <td>
                  <DdayBadge value={p.dday} urgent={p.urgent} />
                </td>
                <td className="mp-muted">
                  <span className="mp-inline-icon">
                    <Icon name="bell" size={14} />
                    {p.alarm}
                  </span>
                </td>
                <td className="mp-col-actions">
                  {/* 비교 화면에서 함께 비교할 정책을 더 골라요 */}
                  {p.canCompare === false ? (
                    <button
                      type="button"
                      className="mp-btn mp-btn-outline mp-btn-xs"
                      disabled
                      aria-label={`${p.name} 비교`}
                      title="비교할 수 없는 정책이에요"
                    >
                      비교
                    </button>
                  ) : (
                    <Link
                      to={compareUrl([p.id])}
                      className="mp-btn mp-btn-outline mp-btn-xs"
                      aria-label={`${p.name} 비교`}
                    >
                      비교
                    </Link>
                  )}
                  <button
                    type="button"
                    className="mp-bookmark"
                    onClick={() => remove(p.id)}
                    aria-label={`${p.name} 관심 해제`}
                    title="관심 해제"
                  >
                    <Icon name="bookmark" size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={6} className="mp-empty">
                  아직 저장한 관심 정책이 없어요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default InterestSection;
