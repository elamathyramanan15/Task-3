import React, { useEffect, useState } from "react";
import CommentModal from "../components/feed/CommentModal";
import ShareModal from "../components/feed/ShareModal";
import { FaHeart, FaRegComment } from "react-icons/fa";
import { IoPaperPlaneOutline } from "react-icons/io5";

function shufflePosts(posts) {
  return [...posts].sort(() => Math.random() - 0.5);
}

function isLargeTile(index) {
  const pos = index % 7;
  return pos === 0 || pos === 6;
}

function ExploreTile({ post, index, onPostClick, onShareClick }) {
  const [hovered, setHovered] = useState(false);
  const large = isLargeTile(index);
  const mediaSrc = post.mediaUrl || post.image || post.postImage;

  return (
    <div
      onClick={() => onPostClick(post)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        gridColumn: large ? "span 2" : "span 1",
        gridRow: large ? "span 2" : "span 1",
        position: "relative",
        aspectRatio: "1 / 1",
        overflow: "hidden",
        cursor: "pointer",
        background: "#efefef",
      }}
    >
      {post.mediaType === "video" ? (
        <video
          src={mediaSrc}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : (
        <img
          src={mediaSrc}
          alt="explore post"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      )}

      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onShareClick(post);
        }}
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          zIndex: 20,
          background: "rgba(0,0,0,0.55)",
          border: "none",
          borderRadius: "50%",
          width: "34px",
          height: "34px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          cursor: "pointer",
        }}
      >
        <IoPaperPlaneOutline size={20} />
      </button>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.45)",
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.18s ease",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          pointerEvents: "none",
        }}
      >
        <div style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>
          <FaHeart /> {post.likesCount || 0}
        </div>

        <div style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>
          <FaRegComment /> {post.commentsCount || 0}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [sharePost, setSharePost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExplorePosts();
  }, []);

  const fetchExplorePosts = async () => {
    try {
      const response = await fetch("http://127.0.0.1:5000/posts/feed");
      const data = await response.json();

      if (data.success) {
        setPosts(shufflePosts(data.posts || []));
      }
    } catch (error) {
      console.error("Explore posts error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        flex: 1,
        overflowY: "auto",
        background: "#fff",
        padding: "24px",
      }}
    >
      {loading && (
        <div style={{ textAlign: "center", color: "#8e8e8e", paddingTop: "80px" }}>
          Loading explore posts...
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div style={{ textAlign: "center", color: "#8e8e8e", paddingTop: "80px" }}>
          No posts available in Explore.
        </div>
      )}

      {!loading && posts.length > 0 && (
        <div
          style={{
            maxWidth: "935px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "3px",
          }}
        >
          {posts.map((post, index) => (
            <ExploreTile
              key={post.postId}
              post={post}
              index={index}
              onPostClick={setSelectedPost}
              onShareClick={setSharePost}
            />
          ))}
        </div>
      )}

      {selectedPost && (
        <CommentModal
          post={selectedPost}
          comments={comments}
          setComments={setComments}
          onClose={() => {
            setSelectedPost(null);
            setComments([]);
          }}
        />
      )}

      {sharePost && (
        <ShareModal
          post={sharePost}
          onClose={() => setSharePost(null)}
        />
      )}
    </main>
  );
}