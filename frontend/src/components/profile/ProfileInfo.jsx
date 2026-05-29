import React from "react";

function ProfileInfo({
  user2,
  name,
  username,
  bio,
  postsCount,
  followersCount,
  followingCount,
  hasStory,
  onStoryClick,
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: "40px",
        padding: "24px 20px 20px",
        alignItems: "flex-start",
        background: "#fff",
      }}
    >
      <div
        onClick={hasStory ? onStoryClick : undefined}
        style={{
          padding: hasStory ? "4px" : "0",
          borderRadius: "50%",
          background: hasStory
            ? "linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)"
            : "transparent",
          cursor: hasStory ? "pointer" : "default",
          flexShrink: 0,
        }}
      >
        <img
          src={user2}
          alt="profile"
          style={{
            width: "130px",
            height: "130px",
            borderRadius: "50%",
            objectFit: "cover",
            border: hasStory ? "4px solid white" : "none",
            display: "block",
          }}
        />
      </div>

      <div style={{ flex: 1, paddingTop: "10px", textAlign: "left" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "10px",
          }}
        >
          <span style={{ fontSize: "22px", fontWeight: "600", color: "#262626" }}>
            {username}
          </span>
        </div>

        <div style={{ fontSize: "14px", color: "#262626", marginBottom: "8px" }}>
          {name}
        </div>

        <div style={{ display: "flex", gap: "20px", marginBottom: "10px" }}>
          <span style={{ fontSize: "14px", color: "#262626" }}>
            <b>{postsCount}</b> posts
          </span>
          <span style={{ fontSize: "14px", color: "#262626" }}>
            <b>{followersCount}</b> followers
          </span>
          <span style={{ fontSize: "14px", color: "#262626" }}>
            <b>{followingCount}</b> following
          </span>
        </div>

        <div style={{ fontSize: "13px", color: "#262626", lineHeight: "1.5" }}>
          {bio}
        </div>
      </div>
    </div>
  );
}

export default ProfileInfo;