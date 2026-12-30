import { useState } from "react";
import MapView from "./MapView";

const ITC_LOCATION = {
  coords: [106.6297, 10.8066],
  label: "Trường Cao đẳng Công nghệ Thông tin TP.HCM (ITC) - 12 Trịnh Đình Thảo, Tân Phú, TP.HCM",
};

function Footer({ selectedLocation, onLocationChange, onToast }) {
  const [feedback, setFeedback] = useState("");
  const [showFooterMap, setShowFooterMap] = useState(false);

  const hasMapboxToken = Boolean(
    import.meta.env.VITE_MAPBOX_TOKEN &&
      import.meta.env.VITE_MAPBOX_TOKEN !== "pk.YOUR_PUBLIC_TOKEN"
  );

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const trimmed = feedback.trim();
    if (!trimmed) return;
    setFeedback("");
    onToast?.("Đã gửi góp ý cho lớp học.");
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <form className="feedback-bar" onSubmit={handleFeedbackSubmit}>
          <input
            type="text"
            placeholder="Góp ý nhanh cho lớp học..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
          <button type="submit">Gửi góp ý</button>
        </form>

        <div className="footer-address-row">
          <div>
            <strong>📍 {ITC_LOCATION.label}</strong>
            <p>
              Tọa độ mặc định: [{ITC_LOCATION.coords[0]}, {ITC_LOCATION.coords[1]}]
            </p>
          </div>
          <div className="footer-actions">
            {hasMapboxToken && (
              <button
                type="button"
                className="btn-outline"
                onClick={() => setShowFooterMap((prev) => !prev)}
              >
                {showFooterMap ? "Ẩn bản đồ chân trang" : "Hiện bản đồ chân trang"}
              </button>
            )}
            <a
              className="ghost-link"
              href="https://www.google.com/maps/search/?api=1&query=10.8066,106.6297"
              target="_blank"
              rel="noreferrer"
            >
              Mở trong Maps ↗
            </a>
          </div>
        </div>

        {hasMapboxToken && showFooterMap && (
          <div className="footer-map-wrap">
            <MapView
              selectedLocation={selectedLocation || ITC_LOCATION}
              onLocationChange={onLocationChange}
            />
          </div>
        )}

        <div className="footer-bottom">
          <span>© 2026 Letters Social Mini · Phạm Tiến Đạt</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
