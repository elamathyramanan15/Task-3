import { useEffect, useState } from "react";
import { auth } from "../firebase.js";
import StoriesRow from "../components/stories/StoriesRow";
import PostCard from "../components/feed/PostCard";
import "./FeedPage.css";

function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRecommendedPosts = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/recommendations/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Error fetching recommended posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendedPosts();
  }, []);

  return (
    <div className="feed-layout">
      <div className="feed-container">
        <StoriesRow />

        {loading && <p>Loading recommended posts...</p>}

        {!loading && posts.length === 0 && (
          <p>No recommended posts available</p>
        )}

        {!loading &&
          posts.map((post) => (
            <PostCard
              key={post.postId}
              post={post}
            />
          ))}
      </div>
    </div>
  );
}

export default FeedPage;