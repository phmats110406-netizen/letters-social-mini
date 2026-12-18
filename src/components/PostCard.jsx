import { useState } from "react";

function PostCard({ post, onLike }) {
  const [hearts, setHearts] = useState([]);

  function handleLikeClick() {
    onLike(post.id);

    // Tạo một trái tim mới có id duy nhất để kích hoạt hiệu ứng bay lên
    const heartId = Date.now() + Math.random();
    setHearts((prev) => [...prev, heartId]);

    // Tự động xóa trái tim sau khi kết thúc animation (800ms)
    setTimeout(() => {
      setHearts((prev) => prev.filter((id) => id !== heartId));
    }, 800);
  }

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="author-group">
          <strong>{post.author}</strong>
          {post.topic && <span className="topic-badge">{post.topic}</span>}
        </div>
        <span>{post.time}</span>
      </div>

      <p className="post-content">{post.content}</p>

      <div className="post-actions">
        <span className="likes-count">
          {post.likes > 0 ? `❤️ ${post.likes}` : post.likes} lượt thích
        </span>

        <div className="like-btn-wrapper">
          <button
            type="button"
            className="like-btn"
            onClick={handleLikeClick}
          >
            Thích
          </button>

          {hearts.map((id) => (
            <span key={id} className="floating-heart" aria-hidden="true">
              ❤️
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default PostCard;
