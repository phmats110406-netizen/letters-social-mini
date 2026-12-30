import { useState } from "react";

const CONTENT_LIMIT = 120;

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function PostCard({
  post,
  onLike,
  onDeletePost,
  onAddComment,
  onDeleteComment,
  onShare,
}) {
  const [hearts, setHearts] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [commentText, setCommentText] = useState("");

  const isLongPost = post.content.length > CONTENT_LIMIT;
  const comments = post.comments || [];

  function handleLikeClick() {
    const willLike = !post.liked;
    onLike(post.id);

    if (willLike) {
      // Tạo một trái tim mới có id duy nhất để kích hoạt hiệu ứng bay lên
      const heartId = Date.now() + Math.random();
      setHearts((prev) => [...prev, heartId]);

      // Tự động xóa trái tim sau khi kết thúc animation (800ms)
      setTimeout(() => {
        setHearts((prev) => prev.filter((id) => id !== heartId));
      }, 800);
    }
  }

  function handleCommentSubmit(e) {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment?.(post.id, trimmed);
    setCommentText("");
  }

  return (
    <article className="post-card">
      <div className="post-head">
        <div className="post-meta">
          <span className="avatar-circle" aria-hidden="true">
            {getInitials(post.author)}
          </span>
          <div className="author-group">
            <strong>{post.author}</strong>
            {post.topic && <span className="topic-badge">{post.topic}</span>}
          </div>
        </div>
        <span className="post-time">{post.time}</span>
      </div>

      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : `${post.content.slice(0, CONTENT_LIMIT).trimEnd()}...`}
      </p>

      {isLongPost && (
        <button
          type="button"
          className="expand-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      <div className="post-actions">
        <span className="likes-count">
          {post.likes > 0 ? `❤️ ${post.likes}` : post.likes} lượt thích
        </span>

        <div className="action-pills">
          <div className="like-btn-wrapper">
            <button
              type="button"
              className={`pill-btn like-pill ${post.liked ? "is-liked" : ""}`}
              onClick={handleLikeClick}
            >
              {post.liked ? "❤️ Đã thích" : "🤍 Thích"}
            </button>

            {hearts.map((id) => (
              <span key={id} className="floating-heart" aria-hidden="true">
                ❤️
              </span>
            ))}
          </div>

          <button
            type="button"
            className="pill-btn share-pill"
            onClick={() => onShare?.(post)}
          >
            ↗ Chia sẻ
          </button>

          <button
            type="button"
            className="pill-btn delete-pill"
            onClick={() => onDeletePost?.(post.id)}
          >
            ✕ Xóa bài
          </button>
        </div>
      </div>

      <form className="comment-form" onSubmit={handleCommentSubmit}>
        <input
          type="text"
          className="comment-input"
          placeholder="Viết bình luận..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
        />
        <button type="submit" className="comment-submit-btn">
          Gửi
        </button>
      </form>

      {comments.length > 0 && (
        <ul className="comment-list">
          {comments.map((cmt) => (
            <li key={cmt.id} className="comment-item">
              <div className="comment-body">
                <strong>{cmt.author || "Bạn"}:</strong>{" "}
                <span>{cmt.text}</span>
              </div>
              <button
                type="button"
                className="comment-delete-btn"
                aria-label="Xóa bình luận"
                onClick={() => onDeleteComment?.(post.id, cmt.id)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default PostCard;
