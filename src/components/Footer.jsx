import { useRef, useState } from "react";

function Footer() {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState({ type: "", message: "" });

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current?.value.trim() || "";

    if (!rawValue) {
      setNotice({
        type: "error",
        message: "Vui lòng nhập góp ý trước khi gửi.",
      });
      feedbackRef.current?.focus();
      return;
    }

    setNotice({
      type: "success",
      message: `Đã ghi nhận góp ý: "${rawValue}"`,
    });
    feedbackRef.current.value = "";
  }

  return (
    <footer className="footer">
      <p>© 2026 | Letters Social Mini</p>

      <form onSubmit={handleFeedbackSubmit} className="feedback-form">
        <input
          ref={feedbackRef}
          type="text"
          placeholder="Góp ý nhanh cho lớp học..."
          className="feedback-input"
        />
        <button type="submit">Gửi góp ý</button>
      </form>

      {notice.message && (
        <p className={`feedback-notice ${notice.type}`}>{notice.message}</p>
      )}
    </footer>
  );
}

export default Footer;
