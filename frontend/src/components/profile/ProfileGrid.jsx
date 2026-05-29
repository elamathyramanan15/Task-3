import React from "react";
import { BsCamera, BsBookmark } from "react-icons/bs";

function ProfileGrid({ posts, activeTab, setSelectedPost }) {
  if (!posts || posts.length === 0) {
    if (activeTab === "saved") {
      return (
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px 20px",
          gap: "16px",
          textAlign: "center",
        }}>
          <div style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            border: "2px solid #262626",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <BsBookmark size={36} />
          </div>

          <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "700" }}>
            Save
          </h2>

          <p style={{
            margin: 0,
            fontSize: "14px",
            color: "#737373",
            maxWidth: "300px",
            lineHeight: "1.6",
          }}>
            Save photos and videos that you want to see again. No one is notified,
            and only you can see what you've saved.
          </p>
        </div>
      );
    }

    return (
      <div style={{ padding: "16px 20px" }}>
        <h4 style={{
          fontSize: "14px",
          fontWeight: "600",
          marginBottom: "14px",
          color: "#262626",
        }}>
          Getting Started
        </h4>

        <div style={{ display: "flex", gap: "12px" }}>
          <div style={{
            flex: 1,
            border: "1px solid #dbdbdb",
            borderRadius: "12px",
            padding: "30px 20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            textAlign: "center",
          }}>
            <div style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              border: "2px solid #262626",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <BsCamera size={28} />
            </div>

            <h3 style={{ margin: 0, fontSize: "15px", fontWeight: "600" }}>
              Share Photos
            </h3>

            <p style={{
              margin: 0,
              fontSize: "13px",
              color: "#737373",
              lineHeight: "1.5",
            }}>
              When you share photos, they will appear on your profile.
            </p>
          </div>

          <div style={{
            flex: 1,
            border: "1px solid #dbdbdb",
            borderRadius: "12px",
            padding: "30px 20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            textAlign: "center",
          }}>
            <div style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              border: "2px solid #262626",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <BsCamera size={28} />
            </div>

            <h3 style={{ margin: 0, fontSize: "15px", fontWeight: "600" }}>
              Add Profile Photo
            </h3>

            <p style={{
              margin: 0,
              fontSize: "13px",
              color: "#737373",
              lineHeight: "1.5",
            }}>
              Add a profile photo so your friends know it's you.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "3px",
    }}>
      {posts.map((post) => {
        const imageSrc = post.mediaUrl || post.image || post.postImage;

        return (
          <div
            key={post.postId || post.id}
            onClick={() => setSelectedPost && setSelectedPost(post)}
            style={{
              position: "relative",
              aspectRatio: "1",
              overflow: "hidden",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              const overlay = e.currentTarget.querySelector(".overlay");
              if (overlay) overlay.style.opacity = 1;
            }}
            onMouseLeave={(e) => {
              const overlay = e.currentTarget.querySelector(".overlay");
              if (overlay) overlay.style.opacity = 0;
            }}
          >
            {post.mediaType === "video" ? (
              <video
                src={imageSrc}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <img
                src={imageSrc}
                alt="post"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            )}

            <div className="overlay" style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "20px",
              opacity: 0,
              transition: "opacity 0.2s",
              color: "white",
              fontWeight: "600",
              fontSize: "15px",
            }}>
              <span>❤️ {post.likesCount || 0}</span>
              <span>💬 {post.commentsCount || 0}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ProfileGrid;