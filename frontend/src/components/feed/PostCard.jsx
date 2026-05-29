import { useState, useEffect } from "react";
import { auth } from "../../firebase.js";
import CommentModal from "./CommentModal.jsx";
import ShareModal from "./ShareModal.jsx";
import defaultPic from "../../assets/users/empty_dp.jpeg";
import {
  FaHeart,
  FaRegHeart,
  FaRegComment,
  FaRegBookmark,
  FaBookmark,
} from "react-icons/fa";
import { IoPaperPlaneOutline } from "react-icons/io5";
import "./PostCard.css";

function PostCard({ post }) {
  const currentUser = auth.currentUser;
  const currentUid = currentUser?.uid;

  const targetUid = post.uid || post.userId;
  const isOwnPost = currentUid === targetUid;

  const [liked, setLiked] = useState(post.likes?.includes(currentUid) || false);
  const [saved, setSaved] = useState(post.savedBy?.includes(currentUid) || false);
  const [likes, setLikes] = useState(post.likesCount || 0);
  const [likesList, setLikesList] = useState(post.likes || []);

  const [followed, setFollowed] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    fetchFollowStatus();
  }, []);

  const fetchFollowStatus = async () => {
    if (!currentUid || !targetUid || isOwnPost) return;

    try {
      const response = await fetch(`http://127.0.0.1:5000/user/${currentUid}`);
      const data = await response.json();

      if (data.success) {
        const followingList = data.user.following || [];
        setFollowed(followingList.includes(targetUid));
      }
    } catch (error) {
      console.error("Fetch follow status error:", error);
    }
  };

  const handleLike = async () => {
    if (!currentUid) return alert("Please login first");

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/posts/${post.postId}/like`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: currentUid }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setLiked(data.data.liked);
        setLikes(data.data.likesCount);

        if (data.data.liked) {
          setLikesList((prev) =>
            prev.includes(currentUid) ? prev : [...prev, currentUid]
          );
        } else {
          setLikesList((prev) => prev.filter((id) => id !== currentUid));
        }
      }
    } catch (error) {
      console.error("Like error:", error);
    }
  };

  const handleSave = async () => {
    if (!currentUid) return alert("Please login first");

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/posts/${post.postId}/save`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: currentUid }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setSaved(data.data.saved);
      }
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  const handleFollow = async () => {
    if (!currentUid) return alert("Please login first");
    if (!targetUid) return alert("Post owner ID missing");

    try {
      const response = await fetch("http://127.0.0.1:5000/user/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentUid, targetUid }),
      });

      const data = await response.json();

      if (data.success) {
        setFollowed(data.data.following);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  const mediaSrc = post.mediaUrl || post.postImage;
  const avatarSrc = post.userProfile || post.avatar || defaultPic;

  const updatedPost = {
    ...post,
    likes: likesList,
    likesCount: likes,
    userProfile: avatarSrc,
  };

  return (
    <div className="post-card">
      <div className="post-header">
        <div className="post-user">
          <img src={avatarSrc} alt={post.username} className="post-avatar" />

          <div className="post-user-details">
            <div className="post-username">{post.username}</div>
            <div className="post-location">{post.location || "Instagram"}</div>
          </div>
        </div>

        <div className="post-header-right">
          {!isOwnPost && (
            <button
              className={`follow-btn ${followed ? "following" : ""}`}
              onClick={handleFollow}
            >
              {followed ? "Following" : "Follow"}
            </button>
          )}

          <div className="post-more">
            <button className="more-btn" onClick={() => setShowMenu(!showMenu)}>
              •••
            </button>

            {showMenu && (
              <div className="post-menu">
                <p>Unfollow</p>
                <p>Report</p>
                <p>Add to Favorites</p>
                <p>Cancel</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {post.mediaType === "video" ? (
        <video controls className="post-image">
          <source src={mediaSrc} type="video/mp4" />
        </video>
      ) : (
        <img src={mediaSrc} alt="" className="post-image" />
      )}

      <div className="post-actions">
        <div className="post-actions-left">
          {liked ? (
            <FaHeart size={26} color="red" className="post-icon" onClick={handleLike} />
          ) : (
            <FaRegHeart size={26} className="post-icon" onClick={handleLike} />
          )}

          <FaRegComment
            size={24}
            className="post-icon"
            onClick={() => setShowComments(true)}
          />

          <IoPaperPlaneOutline
            size={25}
            className="post-icon"
            onClick={() => setShowShare(true)}
          />
        </div>

        {saved ? (
          <FaBookmark size={22} className="post-icon" onClick={handleSave} />
        ) : (
          <FaRegBookmark size={22} className="post-icon" onClick={handleSave} />
        )}
      </div>

      <div className="post-content">
        <div className="post-likes">{likes.toLocaleString()} likes</div>

        <div className="post-caption">
          <b>{post.username}</b> {post.caption}
        </div>

        <div className="post-time">{post.createdAt || post.time}</div>
      </div>

      {showComments && (
        <CommentModal
          post={updatedPost}
          comments={comments}
          setComments={setComments}
          onClose={() => setShowComments(false)}
        />
      )}

      {showShare && (
  <ShareModal
    post={updatedPost}
    onClose={() => setShowShare(false)}
  />
)}
    </div>
  );
}

export default PostCard;