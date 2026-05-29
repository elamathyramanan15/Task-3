import { useRef, useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./EditProfilePage.css";
import { AppContext } from "../App";
import { auth } from "../firebase.js";
import defaultPic from "../assets/users/empty_dp.jpeg";

function EditProfilePage() {
  const {
    profileData,
    updateProfile,
    fetchCurrentProfile,
  } = useContext(AppContext);

  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [previewPhoto, setPreviewPhoto] = useState(defaultPic);
  const [profilePicUrl, setProfilePicUrl] = useState("");
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState("Prefer not to say");
  const [website, setWebsite] = useState("");
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");

  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true);

  useEffect(() => {
    fetchFreshProfile();
  }, []);

  const fetchFreshProfile = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setFetchingProfile(false);
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/user/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        const user = data.user;

        const finalUsername =
          user.username ||
          currentUser.displayName ||
          currentUser.email?.split("@")[0] ||
          "instagram_user";

        const finalName =
          user.name ||
          currentUser.displayName ||
          finalUsername;

        const finalPhoto =
          user.profilePicUrl ||
          user.profilePic ||
          "";

        setUsername(finalUsername);
        setName(finalName);
        setBio(user.bio || "");
        setGender(user.gender || "Prefer not to say");
        setWebsite(user.website || "");
        setProfilePicUrl(finalPhoto);
        setPreviewPhoto(finalPhoto || defaultPic);

        updateProfile({
          username: finalUsername,
          name: finalName,
          bio: user.bio || "",
          gender: user.gender || "Prefer not to say",
          website: user.website || "",
          photo: finalPhoto,
          followersCount: user.followersCount || 0,
          followingCount: user.followingCount || 0,
        });
      } else {
        setPreviewPhoto(defaultPic);
      }
    } catch (error) {
      console.error("Fetch edit profile error:", error);
      setPreviewPhoto(defaultPic);
    } finally {
      setFetchingProfile(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const localPreview = URL.createObjectURL(file);
    setPreviewPhoto(localPreview);

    try {
      setUploadingPhoto(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "profile_pics");

      const response = await fetch("http://127.0.0.1:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setProfilePicUrl(data.url);
        setPreviewPhoto(data.url);
      } else {
        alert(data.message || "Profile photo upload failed");
        setPreviewPhoto(profilePicUrl || defaultPic);
      }
    } catch (error) {
      console.error("Profile photo upload error:", error);
      alert("Server error while uploading profile photo");
      setPreviewPhoto(profilePicUrl || defaultPic);
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      alert("Please login first");
      return;
    }

    try {
      setLoading(true);

      const finalProfilePic = profilePicUrl?.trim() || "";

      const updatedData = {
        username,
        name,
        bio,
        gender,
        website,
        profilePicUrl: finalProfilePic,
        profilePic: finalProfilePic,
      };

      const response = await fetch(
        `http://127.0.0.1:5000/user/${currentUser.uid}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedData),
        }
      );

      const data = await response.json();

      if (data.success) {
        updateProfile({
          username,
          name,
          bio,
          gender,
          website,
          photo: finalProfilePic,
        });

        if (fetchCurrentProfile) {
          await fetchCurrentProfile(currentUser);
        }

        alert("Profile updated successfully");
        navigate("/app/profile");
      } else {
        alert(data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      alert("Server error while updating profile");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingProfile) {
    return (
      <div className="edit-layout">
        <div className="edit-content">
          <h1>Edit profile</h1>
          <p style={{ color: "#8e8e8e" }}>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-layout">
      <div className="edit-content">
        <h1>Edit profile</h1>

        <div className="edit-profile-box">
          <div className="edit-user">
            <img
              src={previewPhoto || defaultPic}
              alt="profile"
              className="edit-avatar"
            />

            <div className="edit-user-info">
              <h3>{username || profileData.username || "instagram_user"}</h3>
              <p>{name || profileData.name || ""}</p>

              {uploadingPhoto && (
                <p style={{ color: "#0095f6", fontSize: "13px" }}>
                  Uploading photo...
                </p>
              )}
            </div>
          </div>

          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handlePhotoChange}
          />

          <button
            className="change-photo-btn"
            onClick={() => fileInputRef.current.click()}
            disabled={uploadingPhoto}
            style={{
              opacity: uploadingPhoto ? 0.7 : 1,
              cursor: uploadingPhoto ? "not-allowed" : "pointer",
            }}
          >
            {uploadingPhoto ? "Uploading..." : "Change photo"}
          </button>
        </div>

        <div className="edit-form">
          <div className="form-group">
            <label>Profile Photo URL</label>
            <input
              type="text"
              placeholder="Cloudinary profile image URL"
              value={profilePicUrl}
              onChange={(e) => {
                setProfilePicUrl(e.target.value);
                setPreviewPhoto(e.target.value || defaultPic);
              }}
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Website</label>
            <input
              type="text"
              placeholder="Website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
            <p className="helper-text">
              Editing your links is only available on mobile.
            </p>
          </div>

          <div className="form-group">
            <label>Bio</label>
            <textarea
              placeholder="Bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option>Prefer not to say</option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>

          <div className="toggle-section">
            <div className="toggle-card">
              <div className="toggle-card-text">
                <h4>Show account suggestions on profiles</h4>
                <p>
                  Choose whether people can see similar account suggestions
                  on your profile.
                </p>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div className="submit-btn-wrapper">
            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={loading || uploadingPhoto}
            >
              {loading ? "Saving..." : uploadingPhoto ? "Uploading..." : "Submit"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditProfilePage;