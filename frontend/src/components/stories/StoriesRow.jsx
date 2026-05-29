import { useState, useEffect, useContext } from "react";
import { FaPlus, FaHeart, FaRegHeart } from "react-icons/fa";
import { IoPaperPlaneOutline } from "react-icons/io5";
import { BsThreeDots } from "react-icons/bs";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase.js";
import { AppContext } from "../../App.jsx";
import defaultPic from "../../assets/users/empty_dp.jpeg";

import "./StoriesRow.css";

function StoriesRow() {
  const { profileData } = useContext(AppContext);

  const [currentUid, setCurrentUid] = useState(null);
  const [stories, setStories] = useState([]);
  const [myStory, setMyStory] = useState(null);
  const [viewedStories, setViewedStories] = useState([]);

  const [activeUserIndex, setActiveUserIndex] = useState(null);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState(false);

  const [showCreateStory, setShowCreateStory] = useState(false);
  const [storyUrl, setStoryUrl] = useState("");
  const [storyFile, setStoryFile] = useState(null);
  const [storyType, setStoryType] = useState("image");
  const [storyLoading, setStoryLoading] = useState(false);

  const activeStoryUser =
    activeUserIndex !== null
      ? activeUserIndex === -1
        ? myStory
        : stories[activeUserIndex]
      : null;

  const currentStory = activeStoryUser?.stories?.[storyIndex] || null;

  useEffect(() => {
    const savedViewed = JSON.parse(localStorage.getItem("viewedStories") || "[]");
    setViewedStories(savedViewed);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUid(user.uid);
        fetchStories(user.uid);
      }
    });

    return () => unsubscribe();
  }, []);

  const markStoryAsViewed = (uid) => {
    if (!uid) return;

    const savedViewed = JSON.parse(localStorage.getItem("viewedStories") || "[]");

    if (!savedViewed.includes(uid)) {
      const updatedViewed = [...savedViewed, uid];
      localStorage.setItem("viewedStories", JSON.stringify(updatedViewed));
      setViewedStories(updatedViewed);
    }
  };

  const fetchStories = async (uid = currentUid) => {
    if (!uid) return;

    try {
      const response = await fetch(`http://127.0.0.1:5000/stories?uid=${uid}`);
      const data = await response.json();

      if (data.success) {
        const currentUserStory = data.stories.find((story) => story.uid === uid);
        const otherStories = data.stories.filter((story) => story.uid !== uid);

        setMyStory(currentUserStory || null);
        setStories(otherStories);
      }
    } catch (error) {
      console.error("Fetch stories error:", error);
    }
  };

  const handleStoryFileChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setStoryFile(file);

    if (file.type.startsWith("video")) {
      setStoryType("video");
    } else {
      setStoryType("image");
    }

    try {
      setStoryLoading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "stories");

      const response = await fetch("http://127.0.0.1:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setStoryUrl(data.url);
      } else {
        alert(data.message || "Cloudinary story upload failed");
      }
    } catch (error) {
      console.error("Story upload error:", error);
      alert("Server error while uploading story");
    } finally {
      setStoryLoading(false);
    }
  };

  const handleCreateStory = async () => {
    const user = auth.currentUser;

    if (!user) {
      alert("Please login first");
      return;
    }

    if (!storyUrl.trim()) {
      alert("Please upload story image/video first");
      return;
    }

    try {
      setStoryLoading(true);

      const response = await fetch("http://127.0.0.1:5000/story/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          uid: user.uid,
          username:
            profileData.username ||
            user.displayName ||
            user.email?.split("@")[0] ||
            "user",
          userProfile: profileData.photo || "",
          mediaUrl: storyUrl.trim(),
          mediaType: storyType
        })
      });

      const data = await response.json();

      if (data.success) {
        setStoryUrl("");
        setStoryFile(null);
        setStoryType("image");
        setShowCreateStory(false);

        const savedViewed = JSON.parse(localStorage.getItem("viewedStories") || "[]");
        const updatedViewed = savedViewed.filter((id) => id !== user.uid);
        localStorage.setItem("viewedStories", JSON.stringify(updatedViewed));
        setViewedStories(updatedViewed);

        fetchStories(user.uid);
        alert("Story created successfully");
      } else {
        alert(data.message || "Failed to create story");
      }
    } catch (error) {
      console.error("Create story error:", error);
      alert("Server error while creating story");
    } finally {
      setStoryLoading(false);
    }
  };

  const handleDeleteStory = async () => {
    if (!currentUid || !currentStory?.storyId) return;

    const confirmDelete = window.confirm("Delete this story?");
    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/story/${currentStory.storyId}/delete`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            uid: currentUid
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setActiveUserIndex(null);
        setStoryIndex(0);
        setProgress(0);
        fetchStories(currentUid);
      } else {
        alert(data.message || "Failed to delete story");
      }
    } catch (error) {
      console.error("Delete story error:", error);
      alert("Server error while deleting story");
    }
  };

  const handleStoryClick = (index) => {
    const targetStory = index === -1 ? myStory : stories[index];

    if (!targetStory?.stories || targetStory.stories.length === 0) return;

    markStoryAsViewed(targetStory.uid);

    setActiveUserIndex(index);
    setStoryIndex(0);
    setProgress(0);
    setLiked(false);
  };

  useEffect(() => {
    if (!activeStoryUser) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          nextStory();
          return 0;
        }

        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStoryUser, storyIndex]);

  const nextStory = () => {
    if (!activeStoryUser) return;

    if (storyIndex < activeStoryUser.stories.length - 1) {
      setStoryIndex((prev) => prev + 1);
      setProgress(0);
      setLiked(false);
    } else {
      if (activeUserIndex === -1) {
        if (stories.length > 0) {
          markStoryAsViewed(stories[0].uid);
          setActiveUserIndex(0);
          setStoryIndex(0);
          setProgress(0);
          setLiked(false);
        } else {
          setActiveUserIndex(null);
        }

        return;
      }

      const nextUser = activeUserIndex + 1;

      if (nextUser < stories.length) {
        markStoryAsViewed(stories[nextUser].uid);
        setActiveUserIndex(nextUser);
        setStoryIndex(0);
        setProgress(0);
        setLiked(false);
      } else {
        setActiveUserIndex(null);
        setStoryIndex(0);
        setProgress(0);
        setLiked(false);
      }
    }
  };

  const handleTap = (e) => {
    const screenWidth = window.innerWidth;

    if (e.clientX < screenWidth / 2) {
      if (storyIndex > 0) {
        setStoryIndex((prev) => prev - 1);
        setProgress(0);
        setLiked(false);
      }
    } else {
      nextStory();
    }
  };

  const getStoryRingStyle = (uid) => {
    const isViewed = viewedStories.includes(uid);

    return {
      background: isViewed
        ? "#dbdbdb"
        : "linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)"
    };
  };

  return (
    <>
      {showCreateStory && (
        <div
          onClick={() => setShowCreateStory(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "420px",
              background: "#fff",
              borderRadius: "14px",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}
          >
            <h3 style={{ margin: 0 }}>Create Story</h3>

            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleStoryFileChange}
              style={{
                padding: "10px",
                border: "1px solid #dbdbdb",
                borderRadius: "8px"
              }}
            />

            {storyLoading && (
              <p style={{ fontSize: "13px", color: "#0095f6", margin: 0 }}>
                Uploading story to Cloudinary...
              </p>
            )}

            {storyUrl && storyType === "image" && (
              <img
                src={storyUrl}
                alt="story preview"
                style={{
                  width: "100%",
                  maxHeight: "260px",
                  objectFit: "contain",
                  borderRadius: "8px",
                  border: "1px solid #efefef"
                }}
              />
            )}

            {storyUrl && storyType === "video" && (
              <video
                src={storyUrl}
                controls
                style={{
                  width: "100%",
                  maxHeight: "260px",
                  borderRadius: "8px",
                  border: "1px solid #efefef"
                }}
              />
            )}

            <button
              onClick={handleCreateStory}
              disabled={storyLoading}
              style={{
                background: "#0095f6",
                color: "white",
                border: "none",
                borderRadius: "8px",
                padding: "10px",
                fontWeight: "600",
                cursor: storyLoading ? "not-allowed" : "pointer",
                opacity: storyLoading ? 0.7 : 1
              }}
            >
              {storyLoading ? "Uploading..." : "Create Story"}
            </button>
          </div>
        </div>
      )}

      {activeStoryUser && (
        <div className="story-fullscreen">
          <div className="story-container">
            <div className="story-progress-wrapper">
              {activeStoryUser.stories.map((_, index) => (
                <div className="story-progress-bar" key={index}>
                  <div
                    className="story-progress-fill"
                    style={{
                      width:
                        index < storyIndex
                          ? "100%"
                          : index === storyIndex
                          ? `${progress}%`
                          : "0%",
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="story-top">
              <div className="story-user-info">
                <img
                  src={activeStoryUser.image || defaultPic}
                  alt=""
                  className="story-top-avatar"
                />

                <span>{activeStoryUser.username}</span>
              </div>

              <div className="story-top-right">
                {activeStoryUser.uid === currentUid && (
                  <>
                    <button
                      onClick={() => {
                        setActiveUserIndex(null);
                        setShowCreateStory(true);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        color: "white",
                        fontSize: "13px",
                        cursor: "pointer",
                        fontWeight: "600"
                      }}
                    >
                      Add story
                    </button>

                    <button
                      onClick={handleDeleteStory}
                      style={{
                        background: "none",
                        border: "none",
                        color: "white",
                        fontSize: "13px",
                        cursor: "pointer",
                        fontWeight: "600"
                      }}
                    >
                      Delete
                    </button>
                  </>
                )}

                <BsThreeDots size={22} />

                <span
                  onClick={() => setActiveUserIndex(null)}
                  className="story-close"
                >
                  ✕
                </span>
              </div>
            </div>

            <div className="story-image-container" onClick={handleTap}>
              {currentStory?.mediaType === "video" ? (
                <video
                  src={currentStory?.mediaUrl}
                  controls
                  autoPlay
                  className="story-fullscreen-img"
                />
              ) : (
                <img
                  src={currentStory?.mediaUrl}
                  alt=""
                  className="story-fullscreen-img"
                />
              )}
            </div>

            <div className="story-bottom">
              <input
                type="text"
                placeholder="Send message"
                className="story-message-input"
              />

              <div className="story-icons">
                {liked ? (
                  <FaHeart
                    size={28}
                    color="red"
                    onClick={() => setLiked(false)}
                    style={{ cursor: "pointer" }}
                  />
                ) : (
                  <FaRegHeart
                    size={28}
                    onClick={() => setLiked(true)}
                    style={{ cursor: "pointer" }}
                  />
                )}

                <IoPaperPlaneOutline
                  size={28}
                  style={{ cursor: "pointer" }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="stories-row">
        <div
          className="story"
          onClick={() => {
            if (myStory) {
              handleStoryClick(-1);
            } else {
              setShowCreateStory(true);
            }
          }}
        >
          <div
            className="story-ring"
            style={myStory ? getStoryRingStyle(myStory.uid) : {}}
          >
            {myStory ? (
              <img
                src={myStory.image || defaultPic}
                alt="your-story"
                className="story-avatar"
              />
            ) : (
              <div
                className="story-avatar"
                style={{
                  background: "#efefef",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <FaPlus size={18} />
              </div>
            )}
          </div>

          <span className="story-name">Your story</span>
        </div>

        {stories.length === 0 ? (
          <p style={{ fontSize: "14px", color: "#737373" }}>
            No stories available
          </p>
        ) : (
          stories.map((story, index) => (
            <div
              className="story"
              key={story.id}
              onClick={() => handleStoryClick(index)}
            >
              <div
                className="story-ring"
                style={getStoryRingStyle(story.uid)}
              >
                <img
                  src={story.image || defaultPic}
                  alt={story.username}
                  className="story-avatar"
                />
              </div>

              <span className="story-name">{story.username}</span>
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default StoriesRow;