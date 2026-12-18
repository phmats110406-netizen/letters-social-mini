import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

const FILTER_TOPICS = ["Tất cả", "React", "JavaScript", "UI/UX", "Chia sẻ học tập"];

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");

  function handleAddPost(newPostData) {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newPost = {
      id: Date.now(),
      author: newPostData.author,
      topic: newPostData.topic,
      time: formattedTime,
      content: newPostData.content,
      likes: 0,
    };

    setPosts((prev) => [newPost, ...prev]);
    setSelectedTopic("Tất cả");
  }

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, likes: post.likes + 1 } : post
      )
    );
  }

  const visiblePosts = useMemo(() => {
    if (selectedTopic === "Tất cả") return posts;
    return posts.filter((post) => post.topic === selectedTopic);
  }, [posts, selectedTopic]);

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />
      <main className="page">
        <CreatePostForm onAddPost={handleAddPost} />

        <div className="feed-toolbar">
          <button
            type="button"
            onClick={() => setShowFeed((prev) => !prev)}
          >
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>

          {showFeed && (
            <div className="topic-filters" aria-label="Lọc theo chủ đề">
              {FILTER_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`filter-btn ${selectedTopic === topic ? "active" : ""}`}
                  onClick={() => setSelectedTopic(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>
          )}
        </div>

        {showFeed && (
          <>
            <h2 className="feed-heading">
              Bảng tin ({visiblePosts.length} bài viết)
            </h2>
            {visiblePosts.length > 0 ? (
              <NewsFeed posts={visiblePosts} onLike={handleLike} />
            ) : (
              <div className="empty-state">
                Chưa có bài viết nào thuộc chủ đề "{selectedTopic}".
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;
