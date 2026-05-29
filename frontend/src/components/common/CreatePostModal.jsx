import { useState, useContext } from "react";
import { FaTimes } from "react-icons/fa";
import { BsImage } from "react-icons/bs";
import { auth } from "../../firebase.js";
import { AppContext } from "../../App.jsx";

function CreatePostModal({ isOpen, onClose }) {
  const { profileData } = useContext(AppContext);

  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaFile, setMediaFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [mediaType, setMediaType] = useState("image");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setMediaUrl("");
    setMediaFile(null);
    setCaption("");
    setMediaType("image");
    onClose();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setMediaFile(file);

    if (file.type.startsWith("video")) {
      setMediaType("video");
    } else {
      setMediaType("image");
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "posts");

      const response = await fetch("http://127.0.0.1:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setMediaUrl(data.url);
      } else {
        alert(data.message || "Cloudinary upload failed");
      }
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      alert("Server error while uploading media");
    } finally {
      setUploading(false);
    }
  };

  const handleShare = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      alert("Please login first");
      return;
    }

    if (!mediaUrl.trim()) {
      alert("Please upload image/video first");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:5000/post/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uid: currentUser.uid,
          userId: currentUser.uid,
          username:
            profileData.username ||
            currentUser.displayName ||
            currentUser.email?.split("@")[0] ||
            "user",
          userProfile: profileData.photo || "",
          mediaUrl: mediaUrl.trim(),
          mediaType,
          caption: caption.trim(),
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert("Post created successfully");
        handleClose();
        window.location.reload();
      } else {
        alert(data.message || "Failed to create post");
      }
    } catch (error) {
      console.error("Create post error:", error);
      alert("Server error while creating post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={handleClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "16px",
          width: "460px",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 20px",
            borderBottom: "1px solid #dbdbdb",
          }}
        >
          <span style={{ fontWeight: "600", fontSize: "16px" }}>
            Create new post
          </span>

          <FaTimes
            size={20}
            style={{ cursor: "pointer" }}
            onClick={handleClose}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "24px 20px",
            gap: "14px",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <BsImage size={60} color="#262626" />
            <p style={{ fontSize: "14px", color: "#8e8e8e" }}>
              Upload image/video from your device
            </p>
          </div>

          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
            style={{
              padding: "10px",
              border: "1px solid #dbdbdb",
              borderRadius: "8px",
            }}
          />

          {uploading && (
            <p style={{ fontSize: "13px", color: "#0095f6" }}>
              Uploading to Cloudinary...
            </p>
          )}

          {mediaUrl && mediaType === "image" && (
            <img
              src={mediaUrl}
              alt="preview"
              style={{
                width: "100%",
                maxHeight: "260px",
                objectFit: "contain",
                borderRadius: "8px",
                border: "1px solid #efefef",
              }}
            />
          )}

          {mediaUrl && mediaType === "video" && (
            <video
              src={mediaUrl}
              controls
              style={{
                width: "100%",
                maxHeight: "260px",
                borderRadius: "8px",
                border: "1px solid #efefef",
              }}
            />
          )}

          <textarea
            placeholder="Write a caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={4}
            style={{
              padding: "10px",
              border: "1px solid #dbdbdb",
              borderRadius: "8px",
              outline: "none",
              resize: "none",
              fontFamily: "inherit",
            }}
          />

          <button
            onClick={handleShare}
            disabled={loading || uploading}
            style={{
              background: "#0095f6",
              color: "white",
              border: "none",
              borderRadius: "8px",
              padding: "10px 20px",
              fontWeight: "600",
              fontSize: "14px",
              cursor: "pointer",
              opacity: loading || uploading ? 0.7 : 1,
            }}
          >
            {loading ? "Sharing..." : uploading ? "Uploading..." : "Share"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreatePostModal;