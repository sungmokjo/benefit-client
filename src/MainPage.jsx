import { Link } from "react-router-dom";

function MainPage() {
  return (
    <div className="p-4">
      <h1>토론 야차</h1>
      <p>토론 또는 미니게임을 선택해주세요.</p>

      <div className="mb-2">
        <Link to="/waiting-room">
          <button>토론 대기방 입장</button>
        </Link>
      </div>

      <div className="mb-2">
        <Link to="/minigame">
          <button>미니게임 선택</button>
        </Link>
      </div>
    </div>
  );
}

export default MainPage;
