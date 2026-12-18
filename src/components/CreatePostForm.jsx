import { useState } from "react";

const MAX_CONTENT_LENGTH = 250;
const MIN_AUTHOR_LENGTH = 2;
const MIN_CONTENT_LENGTH = 5;
const TOPICS = ["React", "JavaScript", "UI/UX", "Chia sẻ học tập"];

// Chuẩn hóa chuỗi: lọc thẻ HTML, gộp khoảng trắng thừa, cắt khoảng trắng 2 đầu
function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

// Xác thực dữ liệu đã được làm sạch
function validatePostData(cleanAuthor, cleanContent) {
  const nextErrors = {};

  if (!cleanAuthor) {
    nextErrors.author = "Vui lòng nhập tên tác giả.";
  } else if (cleanAuthor.length < MIN_AUTHOR_LENGTH) {
    nextErrors.author = `Tên tác giả phải có ít nhất ${MIN_AUTHOR_LENGTH} ký tự.`;
  }

  if (!cleanContent) {
    nextErrors.content = "Nội dung bài viết không được để trống.";
  } else if (cleanContent.length < MIN_CONTENT_LENGTH) {
    nextErrors.content = `Nội dung bài viết cần tối thiểu ${MIN_CONTENT_LENGTH} ký tự.`;
  } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
    nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`;
  }

  return nextErrors;
}

function CreatePostForm({ onAddPost }) {
  const [formData, setFormData] = useState({
    author: "",
    topic: "React",
    content: "",
  });
  const [errors, setErrors] = useState({});

  const isOverLimit = formData.content.length > MAX_CONTENT_LENGTH;

  function handleFieldChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    const cleanAuthor = sanitizeText(formData.author);
    const cleanContent = sanitizeText(formData.content);

    const validationErrors = validatePostData(cleanAuthor, cleanContent);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onAddPost({
      author: cleanAuthor,
      topic: formData.topic,
      content: cleanContent,
    });

    setFormData({
      author: "",
      topic: "React",
      content: "",
    });
    setErrors({});
  }

  return (
    <section className="post-form-card">
      <div className="form-header-row">
        <h2>Tạo bài viết mới</h2>
        <span className="form-hint">Controlled Form + Sanitize & Validate</span>
      </div>

      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-group">
          <label htmlFor="author">Tên tác giả</label>
          <input
            id="author"
            type="text"
            placeholder="Nhập họ tên của bạn..."
            value={formData.author}
            onChange={(e) => handleFieldChange("author", e.target.value)}
            className={errors.author ? "input-error" : ""}
          />
          {errors.author && <small className="error-text">{errors.author}</small>}
        </div>

        <div className="form-group">
          <label htmlFor="topic">Chủ đề</label>
          <select
            id="topic"
            value={formData.topic}
            onChange={(e) => handleFieldChange("topic", e.target.value)}
          >
            {TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <div className="label-with-counter">
            <label htmlFor="content">Nội dung bài viết</label>
            <span className={`char-counter ${isOverLimit ? "over-limit" : ""}`}>
              {formData.content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </div>
          <textarea
            id="content"
            rows="3"
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={formData.content}
            onChange={(e) => handleFieldChange("content", e.target.value)}
            className={errors.content || isOverLimit ? "input-error" : ""}
          />
          {errors.content && (
            <small className="error-text">{errors.content}</small>
          )}
        </div>

        <div className="form-actions">
          <button type="submit">Đăng bài</button>
        </div>
      </form>
    </section>
  );
}

export default CreatePostForm;
