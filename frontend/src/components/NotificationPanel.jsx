import React, { useEffect, useState } from "react";
import { auth } from "../firebase";
import defaultPic from "../assets/users/empty_dp.jpeg";

const FILTERS = ["All", "People you follow", "Comments", "Follows"];

function Avatar({ avatar, username, size = 44 }) {
  return (
    <div
      className="rounded-full overflow-hidden flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <img
        src={avatar || defaultPic}
        alt={username}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

function NotificationRow({ notification, onRead, updateFollowStatus }) {
  const {
    id,
    type,
    username,
    avatar,
    text,
    time,
    isRead,
    postThumb,
    following,
  } = notification;

  const [isFollowing, setIsFollowing] = useState(following);

  useEffect(() => {
    setIsFollowing(following);
  }, [following]);

  const handleFollow = async (e) => {
    e.stopPropagation();

    try {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      const response = await fetch("http://127.0.0.1:5000/user/follow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentUid: currentUser.uid,
          targetUid: notification.senderUid,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsFollowing(data.data.following);

        if (updateFollowStatus) {
          updateFollowStatus(notification.senderUid, data.data.following);
        }
      }
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  const hasActionButton = type === "follow" || type === "following";
  const hasThumb = ["like", "comment"].includes(type) && postThumb;

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 hover:bg-[#fafafa] cursor-pointer transition-colors"
      onClick={() => onRead(id)}
    >
      <Avatar avatar={avatar} username={username} size={44} />

      <div className="flex-1 min-w-0">
        <p className="text-sm text-[#262626] leading-snug">
          <span className="font-semibold">{username}</span>{" "}
          <span>{text}</span>{" "}
          <span className="text-[#8e8e8e] text-xs">{time}</span>
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {hasActionButton && (
          <button
            onClick={handleFollow}
            className={`text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors ${
              isFollowing
                ? "bg-[#efefef] text-[#262626]"
                : "bg-[#0095f6] text-white"
            }`}
          >
            {isFollowing ? "Following" : "Follow"}
          </button>
        )}

        {hasThumb && (
          <img
            src={postThumb}
            alt=""
            className="w-11 h-11 rounded object-cover"
          />
        )}

        {!isRead && <div className="w-2 h-2 rounded-full bg-[#0095f6]" />}
      </div>
    </div>
  );
}

export default function NotificationPanel({
  isOpen,
  onClose,
  grouped,
  activeFilter,
  setActiveFilter,
  markAsRead,
  markAllAsRead,
  updateFollowStatus,
  onFollowRequestsClick,
}) {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        markAllAsRead();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const sections = [
    { key: "today", label: "Today" },
    { key: "this_week", label: "This week" },
    { key: "this_month", label: "This month" },
  ];

  const hasAny = sections.some((s) => (grouped[s.key] || []).length > 0);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 72,
        width: 397,
        height: "100vh",
        background: "#fff",
        borderRight: "1px solid #dbdbdb",
        borderRadius: "0 16px 16px 0",
        boxShadow: "4px 0 24px rgba(0,0,0,0.10)",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transform: isOpen ? "translateX(0)" : "translateX(-120%)",
        transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      <div className="flex items-center justify-between px-6 pt-9 pb-5 flex-shrink-0">
        <h2 className="text-[22px] font-bold">Notifications</h2>
        <button onClick={onClose}>✕</button>
      </div>

      <div className="flex gap-2 px-4 pb-4 overflow-x-auto flex-shrink-0">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap ${
              activeFilter === filter
                ? "bg-[#262626] text-white"
                : "bg-[#efefef] text-[#262626]"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="h-px bg-[#dbdbdb] flex-shrink-0" />

      <div className="flex-1 overflow-y-auto">
        <div
          onClick={onFollowRequestsClick}
          className="flex items-center gap-3 px-4 py-3 hover:bg-[#fafafa] cursor-pointer border-b border-[#dbdbdb]"
        >
          <div className="w-11 h-11 rounded-full bg-[#efefef] flex items-center justify-center">
            <span className="text-[20px]">👥</span>
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold">Follow requests</p>
            <p className="text-xs text-[#8e8e8e]">
              No pending requests
            </p>
          </div>

          <span>›</span>
        </div>

        <div className="flex justify-end px-4 py-2">
          <button
            onClick={markAllAsRead}
            className="text-xs font-semibold text-[#0095f6]"
          >
            Mark all as read
          </button>
        </div>

        {!hasAny ? (
          <div className="flex items-center justify-center h-40 text-[#8e8e8e] text-sm">
            No notifications found.
          </div>
        ) : (
          sections.map(({ key, label }) => {
            const items = grouped[key] || [];
            if (items.length === 0) return null;

            return (
              <div key={key}>
                <p className="px-4 pt-4 pb-2 text-sm font-bold">{label}</p>

                {items.map((n) => (
                  <NotificationRow
                    key={n.id}
                    notification={n}
                    onRead={markAsRead}
                    updateFollowStatus={updateFollowStatus}
                  />
                ))}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}