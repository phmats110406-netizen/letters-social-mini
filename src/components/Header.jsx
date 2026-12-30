function Header() {
  return (
    <header className="header">
      <div className="header-brand">
        <span className="brand-logo" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <rect
              x="2.5"
              y="4.5"
              width="19"
              height="15"
              rx="3.5"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M4 6.5L12 12.5L20 6.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h1>Letters Social Mini</h1>
      </div>
      <p>Bảng tin lớp Ứng dụng Web</p>
    </header>
  );
}

export default Header;
