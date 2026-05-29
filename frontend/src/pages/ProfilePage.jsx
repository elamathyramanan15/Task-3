import { useEffect, useState, useContext } from "react";
import "./ProfilePage.css";
import ProfileInfo from "../components/profile/ProfileInfo";
import ProfileActions from "../components/profile/ProfileActions";
import ProfileTabs from "../components/profile/ProfileTabs";
import ProfileGrid from "../components/profile/ProfileGrid";
import CommentModal from "../components/feed/CommentModal";
import { AppContext } from "../App";
import { auth } from "../firebase.js";

function ProfilePage() {
  const { profileData } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState("posts");
  const [userPosts, setUserPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);

  const [userStories, setUserStories] = useState([]);
  const [showStory, setShowStory] = useState(false);
  const [storyIndex, setStoryIndex] = useState(0);

  const [backendProfile, setBackendProfile] = useState(null);

  useEffect(() => {
    fetchUserProfile();
    fetchUserPosts();
    fetchSavedPosts();
    fetchUserStories();
  }, []);

  const fetchUserProfile = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/user/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        setBackendProfile(data.user);
      }
    } catch (error) {
      console.error("Fetch profile error:", error);
    }
  };

  const fetchUserPosts = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/posts/user/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        setUserPosts(data.posts);
      }
    } catch (error) {
      console.error("Fetch user posts error:", error);
    }
  };

  const fetchSavedPosts = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/posts/saved/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        setSavedPosts(data.posts);
      }
    } catch (error) {
      console.error("Fetch saved posts error:", error);
    }
  };

  const fetchUserStories = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/stories/user/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        setUserStories(data.stories);
      }
    } catch (error) {
      console.error("Fetch user stories error:", error);
    }
  };

  const nextStory = () => {
    if (storyIndex < userStories.length - 1) {
      setStoryIndex((prev) => prev + 1);
    } else {
      setShowStory(false);
      setStoryIndex(0);
    }
  };

  const firebaseUser = auth.currentUser;

  const displayProfile = {
    photo:
      backendProfile?.profilePicUrl ||
      backendProfile?.profilePic ||
      profileData.photo,

    name:
      backendProfile?.name ||
      firebaseUser?.displayName ||
      profileData.name ||
      "Instagram User",

    username:
      backendProfile?.username ||
      firebaseUser?.displayName ||
      firebaseUser?.email?.split("@")[0] ||
      profileData.username ||
      "instagram_user",

    bio: backendProfile?.bio || profileData.bio,

    followersCount:
      backendProfile?.followersCount ??
      profileData.followersCount ??
      0,

    followingCount:
      backendProfile?.followingCount ??
      profileData.followingCount ??
      0,
  };

  const postsToShow = activeTab === "saved" ? savedPosts : userPosts;

  return (
    <div className="profile-page">
      <ProfileInfo
        user2={displayProfile.photo}
        name={displayProfile.name}
        username={displayProfile.username}
        bio={displayProfile.bio}
        postsCount={userPosts.length}
        followersCount={displayProfile.followersCount}
        followingCount={displayProfile.followingCount}
        hasStory={userStories.length > 0}
        onStoryClick={() => {
          setShowStory(true);
          setStoryIndex(0);
        }}
      />

      <ProfileActions />

      <ProfileTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <ProfileGrid
        activeTab={activeTab}
        posts={postsToShow}
        setSelectedPost={setSelectedPost}
      />

      {selectedPost && (
        <CommentModal
          post={selectedPost}
          comments={comments}
          setComments={setComments}
          onClose={() => {
            setSelectedPost(null);
            setComments([]);
            fetchSavedPosts();
          }}
        />
      )}

      {showStory && userStories.length > 0 && (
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
              }}
            >
              {displayProfile.username}
            </div>

            {userStories[storyIndex]?.mediaType === "video" ? (
              <video
                src={userStories[storyIndex]?.mediaUrl}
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
                src={userStories[storyIndex]?.mediaUrl}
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

export default ProfilePage;