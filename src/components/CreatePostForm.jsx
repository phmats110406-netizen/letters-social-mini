import { useState } from "react";

const TOPICS = ["React", "JavaScript", "UI/UX", "Chia sẻ học tập"];

function CreatePostForm({ onAddPost, defaultAuthor = "" }) {
  const [author, setAuthor] = useState(defaultAuthor);
  const [topic, setTopic] = useState("JavaScript");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const cleanAuthor = (author || defaultAuthor).trim();
    const cleanContent = content.trim();

    if (!cleanAuthor) {
      setError("Vui lòng nhập tên tác giả.");
      return;
    }
    if (!cleanContent) {
      setError("Vui lòng nhập nội dung bài viết.");
      return;
    }

    onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
    });

    setContent("");
    setError("");
  }

  return (
    <form className="create-post-card" onSubmit={handleSubmit}>
      <div className="create-post-head">
        <h2>Tạo bài viết mới</h2>
        <span className="char-counter">{content.length}/250</span>
      </div>

      <div className="create-post-grid">
        <label className="field-group">
          <span>Tên tác giả</span>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Nhập họ tên của bạn..."
          />
        </label>

        <label className="field-group">
          <span>Chủ đề</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>
            {TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field-group">
        <span>Nội dung bài viết</span>
        <textarea
          rows={4}
          maxLength={250}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
        />
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="create-post-actions">
        <button type="submit" className="btn-primary">
          Đăng bài
        </button>
      </div>
    </form>
  );
}

export default CreatePostForm;
