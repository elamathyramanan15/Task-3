import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase.js";
import defaultPic from "../assets/users/empty_dp.jpeg";
import { BsCamera } from "react-icons/bs";
import { FiGrid } from "react-icons/fi";

function UserProfilePage() {
  const { uid } = useParams();

  const [currentUid, setCurrentUid] = useState(null);
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);

  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);

  const [showStory, setShowStory] = useState(false);
  const [storyIndex, setStoryIndex] = useState(0);
  const [viewedStories, setViewedStories] = useState([]);

  useEffect(() => {
    const savedViewed = JSON.parse(localStorage.getItem("viewedStories") || "[]");
    setViewedStories(savedViewed);

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setCurrentUid(firebaseUser.uid);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (uid) {
      fetchUser();
      fetchUserPosts();
      fetchUserStories();
    }
  }, [uid]);

  useEffect(() => {
    if (currentUid && uid) {
      fetchFollowStatus();
    }
  }, [currentUid, uid]);

  const fetchUser = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/user/${uid}`);
      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        setFollowersCount(data.user.followersCount || 0);
      }
    } catch (error) {
      console.error("Fetch user profile error:", error);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/posts/user/${uid}`);
      const data = await response.json();

      if (data.success) {
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Fetch user posts error:", error);
    }
  };

  const fetchUserStories = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/stories/user/${uid}`);
      const data = await response.json();

      if (data.success) {
        setStories(data.stories || []);
      }
    } catch (error) {
      console.error("Fetch user stories error:", error);
    }
  };

  const fetchFollowStatus = async () => {
    if (!currentUid || !uid || currentUid === uid) return;

    try {
      const response = await fetch(`http://127.0.0.1:5000/user/${currentUid}`);
      const data = await response.json();

      if (data.success) {
        const followingList = data.user.following || [];
        setIsFollowing(followingList.includes(uid));
      }
    } catch (error) {
      console.error("Fetch follow status error:", error);
    }
  };

  const handleFollow = async () => {
    if (!currentUid) {
      alert("Please login first");
      return;
    }

    if (currentUid === uid) return;

    try {
      const response = await fetch("http://127.0.0.1:5000/user/follow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          currentUid,
          targetUid: uid
        })
      });

      const data = await response.json();

      if (data.success) {
        setIsFollowing(data.data.following);
        setFollowersCount(data.data.followersCount || 0);
      } else {
        alert(data.message || "Failed to update follow status");
      }
    } catch (error) {
      console.error("Follow error:", error);
      alert("Server error while updating follow status");
    }
  };

  const markStoryAsViewed = () => {
    if (!uid) return;

    const savedViewed = JSON.parse(localStorage.getItem("viewedStories") || "[]");

    if (!savedViewed.includes(uid)) {
      const updatedViewed = [...savedViewed, uid];
      localStorage.setItem("viewedStories", JSON.stringify(updatedViewed));
      setViewedStories(updatedViewed);
    }
  };

  const openStory = () => {
    if (stories.length === 0) return;

    markStoryAsViewed();
    setStoryIndex(0);
    setShowStory(true);
  };

  const nextStory = () => {
    if (storyIndex < stories.length - 1) {
      setStoryIndex((prev) => prev + 1);
    } else {
      setShowStory(false);
      setStoryIndex(0);
    }
  };

  if (!user) {
    return (
      <div style={{ padding: "40px", fontSize: "16px" }}>
        Loading...
      </div>
    );
  }

  const profileImage = user.profilePicUrl || user.profilePic || defaultPic;
  const username = user.username || user.email?.split("@")[0] || "user";
  const name = user.name || user.email?.split("@")[0] || "";
  const isOwnProfile = currentUid === uid;

  const hasStory = stories.length > 0;
  const isStoryViewed = viewedStories.includes(uid);

  return (
    <div
      style={{
        maxWidth: "935px",
        margin: "0 auto",
        padding: "30px 20px",
        background: "#fff",
        minHeight: "100vh",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: "80px",
          marginBottom: "44px",
          paddingLeft: "40px",
        }}
      >
        <div
          onClick={hasStory ? openStory : undefined}
          style={{
            padding: hasStory ? "4px" : "0",
            borderRadius: "50%",
            background: hasStory
              ? isStoryViewed
                ? "#dbdbdb"
                : "linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)"
              : "transparent",
            cursor: hasStory ? "pointer" : "default",
          }}
        >
          <img
            src={profileImage}
            alt="profile"
            style={{
              width: "150px",
              height: "150px",
              borderRadius: "50%",
              objectFit: "cover",
              border: hasStory ? "4px solid white" : "1px solid #dbdbdb",
              display: "block",
            }}
          />
        </div>

        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              marginBottom: "22px",
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: "24px",
                fontWeight: "400",
                color: "#262626",
              }}
            >
              {username}
            </h2>

            {!isOwnProfile && (
              <button
                onClick={handleFollow}
                style={{
                  background: isFollowing ? "#efefef" : "#0095f6",
                  color: isFollowing ? "#262626" : "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "7px 20px",
                  fontWeight: "600",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                {isFollowing ? "Following" : "Follow"}
              </button>
            )}
          </div>

          <div
            style={{
              display: "flex",
              gap: "36px",
              marginBottom: "22px",
              fontSize: "16px",
              color: "#262626",
            }}
          >
            <span>
              <b>{posts.length}</b> posts
            </span>
            <span>
              <b>{followersCount}</b> followers
            </span>
            <span>
              <b>{user.followingCount || 0}</b> following
            </span>
          </div>

          <div style={{ color: "#262626", fontSize: "14px" }}>
            <div style={{ fontWeight: "600", marginBottom: "4px" }}>
              {name}
            </div>

            <div style={{ lineHeight: "1.5" }}>
              {user.bio}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid #dbdbdb",
          display: "flex",
          justifyContent: "center",
          gap: "60px",
        }}
      >
        <div
          style={{
            borderTop: "1px solid #262626",
            marginTop: "-1px",
            padding: "14px 0",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "12px",
            fontWeight: "600",
            letterSpacing: "1px",
            color: "#262626",
          }}
        >
          <FiGrid size={13} />
          POSTS
        </div>
      </div>

      {posts.length === 0 ? (
        <div
          style={{
            minHeight: "300px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            color: "#262626",
          }}
        >
          <div
            style={{
              width: "62px",
              height: "62px",
              border: "2px solid #262626",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "16px",
            }}
          >
            <BsCamera size={30} />
          </div>

          <h2
            style={{
              fontSize: "28px",
              margin: "0 0 8px",
              fontWeight: "800",
            }}
          >
            No Posts Yet
          </h2>

          <p
            style={{
              fontSize: "14px",
              color: "#737373",
              margin: 0,
            }}
          >
            When {username} shares photos or videos, they'll appear here.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "4px",
          }}
        >
          {posts.map((post) => (
            <div
              key={post.postId}
              style={{
                aspectRatio: "1",
                overflow: "hidden",
                background: "#efefef",
                cursor: "pointer",
              }}
            >
              {post.mediaType === "video" ? (
                <video
                  src={post.mediaUrl}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              ) : (
                <img
                  src={post.mediaUrl}
                  alt="post"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {showStory && stories.length > 0 && (
        <div
          onClick={nextStory}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.9)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowStory(false);
              setStoryIndex(0);
            }}
            style={{
              position: "fixed",
              top: "20px",
              right: "30px",
              background: "none",
              border: "none",
              color: "white",
              fontSize: "28px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>

          <div
            style={{
              width: "380px",
              height: "620px",
              background: "#111",
              borderRadius: "12px",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "12px",
                left: "12px",
                color: "white",
                fontWeight: "600",
                zIndex: 2,
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <img
                src={profileImage}
                alt=""
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
              {username}
            </div>

            {stories[storyIndex]?.mediaType === "video" ? (
              <video
                src={stories[storyIndex]?.mediaUrl}
                controls
                autoPlay
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <img
                src={stories[storyIndex]?.mediaUrl}
                alt="story"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserProfilePage;