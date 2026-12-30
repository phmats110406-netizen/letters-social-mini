import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  onLike,
  onDeletePost,
  onAddComment,
  onDeleteComment,
  onShare,
}) {
  console.log("Render NewsFeed");

  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  if (posts.length === 0) {
    return (
      <p className="empty-feed">
        Chưa có bài viết nào. Hãy đăng bài đầu tiên!
      </p>
    );
  }

  return (
    <section className="feed news-feed">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onDeletePost={onDeletePost}
          onAddComment={onAddComment}
          onDeleteComment={onDeleteComment}
          onShare={onShare}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
