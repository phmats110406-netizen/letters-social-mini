import { useState } from "react";

const ACCOUNTS_KEY = "letters_social_accounts";

function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function AuthModal({ mode, onClose, onAuthSuccess, onToast }) {
  const [tab, setTab] = useState(mode === "register" ? "register" : "login");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const cleanName = name.trim();

    if (cleanName.length < 2) {
      setError("Vui lòng nhập tên (ít nhất 2 ký tự).");
      return;
    }
    if (password.length < 8) {
      setError("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }

    const accounts = readAccounts();

    if (tab === "register") {
      const existed = accounts.some(
        (acc) => acc.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (existed) {
        setError("Tên tài khoản này đã tồn tại. Hãy chuyển sang Đăng nhập.");
        return;
      }

      accounts.push({ name: cleanName, password });
      saveAccounts(accounts);
      setTab("login");
      setPassword("");
      setError("");
      onToast?.("Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.");
      return;
    }

    // Xử lý Đăng nhập
    const matched = accounts.find(
      (acc) =>
        acc.name.toLowerCase() === cleanName.toLowerCase() &&
        acc.password === password
    );

    if (!matched) {
      setError(
        "Sai tên hoặc mật khẩu, hoặc bạn chưa đăng ký tài khoản này."
      );
      return;
    }

    const initials = matched.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

    onAuthSuccess({
      name: matched.name,
      initials: initials || "PTD",
    });
    onClose();
  }

  return (
    <div className="auth-backdrop" role="dialog" aria-modal="true" aria-label="Tài khoản">
      <div className="auth-modal">
        <div className="auth-head">
          <div className="auth-tabs">
            <button
              type="button"
              className={tab === "login" ? "active" : ""}
              onClick={() => {
                setTab("login");
                setError("");
              }}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              className={tab === "register" ? "active" : ""}
              onClick={() => {
                setTab("register");
                setError("");
              }}
            >
              Đăng ký
            </button>
          </div>
          <button type="button" className="auth-close" onClick={onClose} aria-label="Đóng">
            ✕
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Tên
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên của bạn..."
              autoFocus
            />
          </label>

          <label>
            Mật khẩu (tối thiểu 8 ký tự)
            <input
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="auth-submit">
            {tab === "login" ? "Đăng nhập" : "Đăng ký tài khoản"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AuthModal;
