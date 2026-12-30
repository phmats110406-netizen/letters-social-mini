const API_URL = "https://jsonplaceholder.typicode.com/posts";
const TOPICS = ["React", "JavaScript", "UI/UX", "Chia sẻ học tập"];

function mapApiPost(item, index) {
  return {
    id: item.id,
    author: item.author || `Thành viên #${item.userId || index + 1}`,
    topic: item.topic || TOPICS[index % TOPICS.length],
    time: item.time || "Vừa xong",
    content: item.body || item.content || "",
    likes: typeof item.likes === "number" ? item.likes : (index % 7) + 1,
    liked: Boolean(item.liked),
    comments: Array.isArray(item.comments) ? item.comments : [],
    location: item.location || null,
  };
}

export async function getPosts(signal) {
  const response = await fetch(`${API_URL}?_limit=5`, { signal });
  if (!response.ok) {
    throw new Error(`Lỗi tải bài viết (HTTP ${response.status})`);
  }
  const data = await response.json();
  return data.map((item, idx) => mapApiPost(item, idx));
}

export async function createPost(newPost) {
  const payload = {
    userId: 1,
    title: newPost.topic,
    body: newPost.content,
    author: newPost.author,
    topic: newPost.topic,
    location: newPost.location || null,
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Gửi bài viết thất bại (HTTP ${response.status})`);
  }

  const created = await response.json();
  return {
    ...mapApiPost(created, 0),
    id: created.id || Date.now(),
    author: newPost.author,
    topic: newPost.topic,
    time: newPost.time,
    content: newPost.content,
    likes: 0,
    liked: false,
    comments: [],
    location: newPost.location || null,
  };
}
