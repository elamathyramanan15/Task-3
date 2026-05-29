import { useEffect, useState } from "react";
import { auth } from "../../firebase.js";
import defaultPic from "../../assets/users/empty_dp.jpeg";
import { FaFacebook, FaWhatsapp, FaThreads } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";
import { SiMessenger, SiX } from "react-icons/si";
import { IoClose, IoCopyOutline, IoCheckmarkOutline } from "react-icons/io5";
import "./ShareModal.css";

const shareOptions = [
  { id: "copy", label: "Copy link", icon: <IoCopyOutline size={22} /> },
  { id: "facebook", label: "Facebook", icon: <FaFacebook size={22} color="#1877F2" /> },
  { id: "messenger", label: "Messenger", icon: <SiMessenger size={22} color="#0084FF" /> },
  { id: "whatsapp", label: "WhatsApp", icon: <FaWhatsapp size={22} color="#25D366" /> },
  { id: "email", label: "Email", icon: <MdEmail size={22} color="#EA4335" /> },
  { id: "threads", label: "Threads", icon: <FaThreads size={22} /> },
  { id: "x", label: "X", icon: <SiX size={20} /> },
];

function ShareModal({ post, onClose }) {
  const currentUser = auth.currentUser;

  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [sentTo, setSentTo] = useState({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const fetchUsers = async () => {
    try {
      const url = search.trim()
        ? `http://127.0.0.1:5000/users/search?q=${search}`
        : "http://127.0.0.1:5000/users/search?q=";

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        const filtered = (data.users || []).filter(
          (user) => user.uid !== currentUser?.uid
        );

        setUsers(filtered);
      }
    } catch (error) {
      console.error("Share users fetch error:", error);
    }
  };

  async function handleSend(user) {
    if (!currentUser || !user?.uid || !post?.postId) return;

    try {
      const chatResponse = await fetch("http://127.0.0.1:5000/chat/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          currentUid: currentUser.uid,
          targetUid: user.uid
        })
      });

      const chatData = await chatResponse.json();

      if (!chatData.success) {
        alert(chatData.message || "Unable to create chat");
        return;
      }

      const sharedPost = {
        postId: post.postId,
        uid: post.uid,
        username: post.username,
        userProfile: post.userProfile,
        mediaUrl: post.mediaUrl || post.postImage,
        mediaType: post.mediaType || "image",
        caption: post.caption || "",
        likesCount: post.likesCount || 0,
        commentsCount: post.commentsCount || 0
      };

      const msgResponse = await fetch("http://127.0.0.1:5000/message/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chatId: chatData.chat.chatId,
          senderId: currentUser.uid,
          text: "Shared a post",
          messageType: "post",
          sharedPost
        })
      });

      const msgData = await msgResponse.json();

      if (msgData.success) {
        setSentTo((prev) => ({ ...prev, [user.uid]: true }));
      } else {
        alert(msgData.message || "Post not shared");
      }
    } catch (error) {
      console.error("Share post error:", error);
      alert("Server error while sharing post");
    }
  }

  function handleShareOption(id) {
    if (id === "copy") {
      navigator.clipboard?.writeText(post?.mediaUrl || post?.postImage || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="share-overlay" onClick={onClose}>
      <div className="share-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="share-header">
          <button className="share-close-btn" onClick={onClose}>
            <IoClose size={24} />
          </button>
          <span className="share-title">Share</span>
          <div style={{ width: 24 }} />
        </div>

        <div className="share-search-wrap">
          <input
            className="share-search"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="share-users-scroll">
          {users.map((user) => {
            const profilePic = user.profilePicUrl || user.profilePic || defaultPic;

            return (
              <div key={user.uid} className="share-user-item">
                <div className="share-user-avatar-wrap">
                  <img
                    src={profilePic}
                    alt={user.username}
                    className="share-user-avatar"
                  />
                </div>

                <span className="share-user-name">
                  {user.username || "user"}
                </span>

                <button
                  className={`share-send-btn ${sentTo[user.uid] ? "sent" : ""}`}
                  onClick={() => handleSend(user)}
                >
                  {sentTo[user.uid] ? "Sent" : "Send"}
                </button>
              </div>
            );
          })}
        </div>

        <div className="share-divider" />

        <div className="share-options-scroll">
          {shareOptions.map((opt) => (
            <div
              key={opt.id}
              className="share-option-item"
              onClick={() => handleShareOption(opt.id)}
            >
              <div className="share-option-icon">
                {opt.id === "copy" && copied ? (
                  <IoCheckmarkOutline size={22} color="#22c55e" />
                ) : (
                  opt.icon
                )}
              </div>

              <span className="share-option-label">
                {opt.id === "copy" && copied ? "Copied!" : opt.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ShareModal;