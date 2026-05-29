import { useState, useMemo, useEffect } from "react";
import { auth } from "../firebase";

const FILTER_TYPE_MAP = {
  All: null,
  "People you follow": ["follow", "following"],
  Comments: ["comment"],
  Follows: ["follow", "following"],
};

export default function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [currentUser, setCurrentUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser?.uid) return;

    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 2500);

    return () => clearInterval(interval);
  }, [currentUser]);

  const fetchNotifications = async () => {
    try {
      if (!currentUser?.uid) return;

      const response = await fetch(
        `http://127.0.0.1:5000/notifications/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        const formatted = (data.notifications || []).map((n) => ({
          id: n.notificationId || n.id,
          notificationId: n.notificationId || n.id,
          senderUid: n.senderUid,
          section: getSection(n.createdAt),
          type: n.following && n.type === "follow" ? "following" : n.type,
          username: n.username || "user",
          avatar: n.userProfile || "",
          text: buildText(n),
          time: formatTime(n.createdAt),
          isRead: n.isRead || false,
          postThumb: n.postThumb || "",
          postCaption: n.postCaption || "",
          following: n.following || false,
        }));

        setNotifications(formatted);
      }
    } catch (error) {
      console.error("Fetch notifications error:", error);
    }
  };

  const buildText = (notification) => {
    if (notification.text) return notification.text;

    switch (notification.type) {
      case "follow":
        return "started following you.";

      case "like":
        return "liked your photo.";

      case "comment":
        return "commented on your post.";

      default:
        return "";
    }
  };

  const getSection = (createdAt) => {
    if (!createdAt) return "today";

    const created = new Date(createdAt);
    const now = new Date();

    const diff = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);

    if (diff < 1) return "today";
    if (diff < 7) return "this_week";

    return "this_month";
  };

  const formatTime = (createdAt) => {
    if (!createdAt) return "now";

    const created = new Date(createdAt);
    const now = new Date();

    const seconds = Math.floor((now - created) / 1000);

    if (seconds < 60) return "now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d`;

    const weeks = Math.floor(days / 7);
    return `${weeks}w`;
  };

  const markAsRead = async (id) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              isRead: true,
            }
          : n
      )
    );

    try {
      await fetch(
        `http://127.0.0.1:5000/notifications/${id}/read`,
        {
          method: "PUT",
        }
      );
    } catch (error) {
      console.error("Mark read error:", error);
    }
  };

  const markAllAsRead = async () => {
    if (!currentUser?.uid) return;

    setNotifications((prev) =>
      prev.map((n) => ({
        ...n,
        isRead: true,
      }))
    );

    try {
      await fetch(
        `http://127.0.0.1:5000/notifications/${currentUser.uid}/read-all`,
        {
          method: "PUT",
        }
      );
    } catch (error) {
      console.error("Mark all read error:", error);
    }
  };

  const updateFollowStatus = (senderUid, following) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.senderUid === senderUid
          ? {
              ...n,
              following,
              type: following && n.type === "follow" ? "following" : "follow",
            }
          : n
      )
    );
  };

  const filteredNotifications = useMemo(() => {
    const types = FILTER_TYPE_MAP[activeFilter];

    if (!types) return notifications;

    return notifications.filter((n) => types.includes(n.type));
  }, [notifications, activeFilter]);

  const grouped = useMemo(() => {
    const groups = {
      today: [],
      this_week: [],
      this_month: [],
    };

    filteredNotifications.forEach((n) => {
      if (groups[n.section]) {
        groups[n.section].push(n);
      }
    });

    return groups;
  }, [filteredNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  return {
    notifications: filteredNotifications,
    grouped,
    activeFilter,
    setActiveFilter,
    markAsRead,
    markAllAsRead,
    unreadCount,
    fetchNotifications,
    updateFollowStatus,
  };
}