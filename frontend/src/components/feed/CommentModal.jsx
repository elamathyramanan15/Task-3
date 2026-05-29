import { useEffect, useState, useContext } from "react";
import { auth } from "../../firebase.js";
import { AppContext } from "../../App.jsx";
import defaultPic from "../../assets/users/empty_dp.jpeg";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { IoPaperPlaneOutline } from "react-icons/io5";
import { BsEmojiSmile } from "react-icons/bs";
import { IoClose } from "react-icons/io5";
import ShareModal from "./ShareModal";
import "./CommentModal.css";

function CommentModal({ post, comments, setComments, onClose }) {
  const { profileData } = useContext(AppContext);

  const [text, setText] = useState("");
  const [likedComments, setLikedComments] = useState({});
  const [showShare, setShowShare] = useState(false);

  const currentUser = auth.currentUser;
  const currentUid = currentUser?.uid;

  const [postLiked, setPostLiked] = useState(
    post?.likes?.includes(currentUid) || false
  );
  const [postLikesCount, setPostLikesCount] = useState(post?.likesCount || 0);

  const mediaSrc = post?.mediaUrl || post?.postImage;
  const avatarSrc = post?.userProfile || post?.avatar || defaultPic;

  useEffect(() => {
    fetchComments();
  }, [post?.postId]);

  const fetchComments = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/posts/${post.postId}/comments`
      );

      const data = await response.json();

      if (data.success) {
        setComments(data.comments || []);
      }
    } catch (error) {
      console.error("Fetch comments error:", error);
    }
  };

  const handlePostLike = async () => {
    if (!currentUid) {
      alert("Please login first");
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/posts/${post.postId}/like`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            uid: currentUid,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setPostLiked(data.data.liked);
        setPostLikesCount(data.data.likesCount);
      }
    } catch (error) {
      console.error("Modal like error:", error);
    }
  };

  const handleSend = async () => {
    if (text.trim() === "") return;

    if (!currentUid) {
      alert("Please login first");
      return;
    }

    try {
      const finalUsername =
        profileData.username ||
        currentUser?.displayName ||
        currentUser?.email?.split("@")[0] ||
        "you";

      const finalProfile =
        profileData.photo ||
        currentUser?.photoURL ||
        defaultPic;

      const response = await fetch(
        `http://127.0.0.1:5000/posts/${post.postId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            uid: currentUid,
            username: finalUsername,
            userProfile: finalProfile,
            text: text.trim(),
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setComments((prev) => [
          ...prev,
          {
            ...data.comment,
            username: data.comment.username || finalUsername,
            userProfile: data.comment.userProfile || finalProfile,
          },
        ]);
        setText("");
      }
    } catch (error) {
      console.error("Add comment error:", error);
    }
  };

  function toggleLike(id) {
    setLikedComments((prev) => ({ ...prev, [id]: !prev[id] }));

    setComments((prev) =>
      prev.map((c) =>
        c.commentId === id
          ? {
              ...c,
              likesCount: likedComments[id]
                ? Math.max((c.likesCount || 1) - 1, 0)
                : (c.likesCount || 0) + 1,
            }
          : c
      )
    );
  }

  return (
    <>
      <div className="cm-overlay" onClick={onClose}>
        <div className="cm-modal" onClick={(e) => e.stopPropagation()}>
          <div className="cm-image-side">
            {post?.mediaType === "video" ? (
              <video className="cm-media" controls>
                <source src={mediaSrc} type="video/mp4" />
              </video>
            ) : (
              <img className="cm-media" src={mediaSrc} alt="" />
            )}
          </div>

          <div className="cm-right-side">
            <div className="cm-header">
              <div className="cm-header-user">
                <img
                  src={avatarSrc || defaultPic}
                  className="cm-header-avatar"
                  alt=""
                />
                <div>
                  <span className="cm-header-username">{post?.username}</span>
                </div>
              </div>

              <button className="cm-more-btn">•••</button>
            </div>

            {post?.caption && (
              <div className="cm-caption-row">
                <img
                  src={avatarSrc || defaultPic}
                  className="cm-item-avatar"
                  alt=""
                />

                <div className="cm-item-content">
                  <p className="cm-item-text">
                    <b>{post?.username}</b> {post?.caption}
                  </p>

                  <span className="cm-item-time">
                    {post?.createdAt || post?.time}
                  </span>
                </div>
              </div>
            )}

            <div className="cm-list">
              {comments.length === 0 ? (
                <p className="cm-empty">No comments yet. Be the first!</p>
              ) : (
                comments.map((c) => (
                  <div key={c.commentId} className="cm-item">
                    <img
                      src={c.userProfile || defaultPic}
                      className="cm-item-avatar"
                      alt=""
                    />

                    <div className="cm-item-content">
                      <p className="cm-item-text">
                        <b>{c.username || "user"}</b> {c.text}
                      </p>

                      <div className="cm-item-meta">
                        <span className="cm-item-time">
                          {c.createdAt || "now"}
                        </span>

                        {(c.likesCount || 0) > 0 && (
                          <span>
                            {c.likesCount} like{c.likesCount !== 1 ? "s" : ""}
                          </span>
                        )}

                        <span className="cm-reply-btn">Reply</span>
                      </div>
                    </div>

                    <button
                      className="cm-like-btn"
                      onClick={() => toggleLike(c.commentId)}
                    >
                      {likedComments[c.commentId] ? (
                        <FaHeart size={12} color="red" />
                      ) : (
                        <FaRegHeart size={12} color="#8e8e8e" />
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="cm-actions">
              <div className="cm-actions-left">
                {postLiked ? (
                  <FaHeart
                    size={24}
                    className="cm-action-icon"
                    color="red"
                    onClick={handlePostLike}
                  />
                ) : (
                  <FaRegHeart
                    size={24}
                    className="cm-action-icon"
                    onClick={handlePostLike}
                  />
                )}

                <IoPaperPlaneOutline
                  size={24}
                  className="cm-action-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowShare(true);
                  }}
                />
              </div>

              <div className="cm-likes-count">
                {postLikesCount.toLocaleString()} likes
              </div>

              <span className="cm-post-time">
                {post?.createdAt || post?.time}
              </span>
            </div>

            <div className="cm-input-row">
              <BsEmojiSmile size={24} className="cm-emoji-icon" />

              <input
                className="cm-input"
                placeholder="Add a comment..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
              />

              {text.trim() && (
                <button className="cm-post-btn" onClick={handleSend}>
                  Post
                </button>
              )}
            </div>
          </div>

          <button className="cm-close-btn" onClick={onClose}>
            <IoClose size={28} color="white" />
          </button>
        </div>
      </div>

      {showShare && (
        <ShareModal
          post={{
            ...post,
            userProfile: avatarSrc,
            mediaUrl: mediaSrc,
          }}
          onClose={() => setShowShare(false)}
        />
      )}
    </>
  );
}

export default CommentModal;