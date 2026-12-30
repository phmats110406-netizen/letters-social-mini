import { useEffect, useMemo, useState } from "react";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import { initialPosts } from "./data/posts";
import { createPost, getPosts } from "./services/postService";

const TOPICS = ["Tất cả", "React", "JavaScript", "UI/UX", "Chia sẻ học tập"];
const NAV_ITEMS = [
  { id: "feed", label: "Bảng tin", icon: "🏠" },
  { id: "explore", label: "Khám phá", icon: "🧭" },
  { id: "saved", label: "Đã lưu", icon: "🔖" },
  { id: "profile", label: "Cá nhân", icon: "👤" },
  { id: "settings", label: "Cài đặt", icon: "⚙️" },
];

function App() {
  const [posts, setPosts] = useState(() =>
    initialPosts.map((post) => ({
      ...post,
      liked: Boolean(post.liked),
      comments: post.comments || [],
      location: post.location || null,
    }))
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeNav, setActiveNav] = useState("feed");
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showFeed, setShowFeed] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [user, setUser] = useState(null);
  const [authModalMode, setAuthModalMode] = useState(null);

  function showToast(message) {
    setToastMsg(message);
    setTimeout(() => {
      setToastMsg((prev) => (prev === message ? "" : prev));
    }, 2400);
  }

  function handleToggleCreateForm() {
    if (!user) {
      showToast("Bạn cần đăng nhập trước khi đăng bài.");
      setAuthModalMode("login");
      return;
    }
    setShowForm((prev) => !prev);
  }

  async function handleRefreshPosts() {
    setLoading(true);
    setError("");
    try {
      const apiPosts = await getPosts();
      if (Array.isArray(apiPosts) && apiPosts.length > 0) {
        setPosts(apiPosts);
      }
    } catch (err) {
      setError(err.message || "Không thể kết nối API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getPosts(controller.signal)
      .then((apiPosts) => {
        if (!active) return;
        if (Array.isArray(apiPosts) && apiPosts.length > 0) {
          setPosts(apiPosts);
        }
        setError("");
      })
      .catch((err) => {
        if (!active || err.name === "AbortError") return;
        setError(err.message || "Không thể kết nối API.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const totalLikes = useMemo(
    () => posts.reduce((sum, post) => sum + post.likes, 0),
    [posts]
  );

  const topContributors = useMemo(() => {
    const map = new Map();
    for (const p of posts) {
      const prev = map.get(p.author) || { author: p.author, likes: 0, topic: p.topic };
      prev.likes += p.likes;
      map.set(p.author, prev);
    }
    return [...map.values()].sort((a, b) => b.likes - a.likes).slice(0, 3);
  }, [posts]);

  const visiblePosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchTopic = selectedTopic === "Tất cả" || post.topic === selectedTopic;
      const matchLiked = !likedOnly || Boolean(post.liked);
      const matchNav =
        activeNav !== "profile" ||
        (user ? post.author === user.name : true);
      const matchQuery =
        !q ||
        post.content.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        post.topic.toLowerCase().includes(q);
      return matchTopic && matchLiked && matchNav && matchQuery;
    });
  }, [posts, selectedTopic, likedOnly, activeNav, user, searchQuery]);

  async function handleAddPost(newPostData) {
    if (!user) {
      showToast("Vui lòng đăng nhập để đăng bài.");
      setAuthModalMode("login");
      return;
    }

    const now = new Date();
    const time = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const draft = {
      author: user.name || newPostData.author,
      topic: newPostData.topic,
      time,
      content: newPostData.content,
      location: selectedLocation,
    };

    try {
      const saved = await createPost(draft);
      setPosts((prev) => [saved, ...prev]);
      showToast("Đã đăng bài qua POST API.");
    } catch {
      setPosts((prev) => [
        { id: Date.now(), ...draft, likes: 0, liked: false, comments: [] },
        ...prev,
      ]);
      showToast("API giả lập lỗi — đã lưu tạm bài viết.");
    }

    setSelectedTopic("Tất cả");
    setShowForm(false);
  }

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        const nextLiked = !post.liked;
        return {
          ...post,
          liked: nextLiked,
          likes: Math.max(0, post.likes + (nextLiked ? 1 : -1)),
        };
      })
    );
  }

  function handleDeletePost(id) {
    setPosts((prev) => prev.filter((post) => post.id !== id));
    showToast("Đã xóa bài viết.");
  }

  function handleAddComment(postId, text) {
    const comment = { id: `${Date.now()}-${Math.random()}`, author: user?.name || "Bạn", text };
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, comments: [...(post.comments || []), comment] } : post
      )
    );
  }

  function handleDeleteComment(postId, commentId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: (post.comments || []).filter((c) => c.id !== commentId) }
          : post
      )
    );
  }

  function handleShare(post) {
    const text = `${post.author} (${post.topic}): ${post.content}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast("Đã sao chép nội dung bài viết.");
  }

  useEffect(() => {
    document.title = `Letters Social Mini · ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-box">
          <span className="brand-mark">✉</span>
          <strong>Letters</strong>
        </div>

        <input
          type="search"
          className="topbar-search"
          placeholder="Tìm bài viết, tác giả, chủ đề..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="auth-controls">
          {user ? (
            <>
              <span className="user-badge">
                <span className="user-avatar">{user.initials}</span>
                <span>{user.name}</span>
              </span>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  setUser(null);
                  setShowForm(false);
                  showToast("Đã đăng xuất.");
                }}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setAuthModalMode("login")}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setAuthModalMode("register")}
              >
                Đăng ký
              </button>
            </>
          )}
        </div>
      </header>

      {toastMsg && <div className="toast-banner">{toastMsg}</div>}

      <div className="workspace-grid">
        <aside className="left-sidebar">
          <nav aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activeNav === item.id ? "is-active" : ""}`}
                onClick={() => setActiveNav(item.id)}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-account-card">
            {user ? (
              <p>Đang hoạt động: <strong>{user.name}</strong></p>
            ) : (
              <>
                <p>Chưa đăng nhập tài khoản lớp.</p>
                <button
                  type="button"
                  className="btn-primary full-w"
                  onClick={() => setAuthModalMode("register")}
                >
                  Tạo tài khoản ngay
                </button>
              </>
            )}
          </div>
        </aside>

        <main className="center-feed">
          <section className="hero-banner">
            <div>
              <span className="hero-tag">LỚP ỨNG DỤNG WEB · ITC</span>
              <h1>Letters Social Mini 4.1</h1>
              <p>
                Bảng tin học tập kết nối REST API & gắn tọa độ bản đồ — {posts.length} bài viết ·{" "}
                {totalLikes} lượt thích.
              </p>
            </div>
            <button
              type="button"
              className="btn-light"
              onClick={handleToggleCreateForm}
            >
              {showForm ? "Đóng form" : "+ Tạo bài viết"}
            </button>
          </section>

          {selectedLocation?.coords && (
            <div className="selected-location-bar">
              <span>
                📍 Gắn vị trí cho bài mới: <strong>{selectedLocation.label}</strong> [
                {selectedLocation.coords[0]}, {selectedLocation.coords[1]}]
              </span>
              <button
                type="button"
                className="clear-loc-btn"
                onClick={() => setSelectedLocation(null)}
              >
                Bỏ chọn
              </button>
            </div>
          )}

          {showForm && user && (
            <CreatePostForm
              onAddPost={handleAddPost}
              defaultAuthor={user.name}
            />
          )}

          <div className="feed-toolbar">
            <div className="feed-title-group">
              <h2>Bảng tin</h2>
              <button
                type="button"
                className="btn-outline"
                onClick={handleRefreshPosts}
              >
                Tải lại từ API
              </button>
            </div>

            <div className="feed-controls">
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                aria-label="Chọn chủ đề"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t === "Tất cả" ? "Tất cả chủ đề" : t}
                  </option>
                ))}
              </select>

              <label className="liked-filter">
                <input
                  type="checkbox"
                  checked={likedOnly}
                  onChange={(e) => setLikedOnly(e.target.checked)}
                />
                Chỉ xem bài đã thích
              </label>

              <button
                type="button"
                className="btn-outline"
                onClick={() => setShowFeed((prev) => !prev)}
              >
                {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
              </button>
            </div>
          </div>

          {showFeed && (
            <>
              {loading && <div className="loading-state">Đang tải bài viết...</div>}
              {!loading && error && (
                <div className="error-state" role="alert">
                  {error}
                </div>
              )}
              {!loading && !error && (
                <NewsFeed
                  posts={visiblePosts}
                  onLike={handleLike}
                  onDeletePost={handleDeletePost}
                  onAddComment={handleAddComment}
                  onDeleteComment={handleDeleteComment}
                  onShare={handleShare}
                />
              )}
            </>
          )}
        </main>

        <aside className="right-sidebar">
          <section className="side-card">
            <h3>🔥 Nổi bật</h3>
            <ul className="rank-list">
              {topContributors.map((item) => (
                <li key={item.author}>
                  <strong>{item.author}</strong>
                  <span>
                    {item.likes} lượt thích · {item.topic}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="side-card">
            <h3>🏷️ Chủ đề lớp học</h3>
            <div className="topic-chips">
              {TOPICS.filter((t) => t !== "Tất cả").map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`chip-btn ${selectedTopic === topic ? "is-selected" : ""}`}
                  onClick={() => setSelectedTopic(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <Footer
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        onToast={showToast}
      />

      {authModalMode && (
        <AuthModal
          mode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onToast={showToast}
          onAuthSuccess={(profile) => {
            setUser(profile);
            showToast(`Xin chào, ${profile.name}!`);
          }}
        />
      )}
    </div>
  );
}

export default App;
