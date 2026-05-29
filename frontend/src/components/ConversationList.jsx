import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { auth } from "../firebase.js";
import defaultPic from "../assets/users/empty_dp.jpeg";

export default function ConversationList() {
  const navigate = useNavigate();
  const { conversationId } = useParams();

  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [conversations, setConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchUsers, setSearchUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    fetchConversations();

    const interval = setInterval(() => {
      fetchConversations();
    }, 2500);

    return () => clearInterval(interval);
  }, [currentUser]);

  useEffect(() => {
    if (searchTerm.trim()) {
      fetchUsers();
    } else {
      setSearchUsers([]);
    }
  }, [searchTerm]);

  const fetchConversations = async () => {
    if (!currentUser) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/chats/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        setConversations(data.chats || []);
      }
    } catch (error) {
      console.error("Fetch conversations error:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/users/search?q=${searchTerm}`
      );

      const data = await response.json();

      if (data.success) {
        const filtered = (data.users || []).filter(
          (user) => user.uid !== currentUser?.uid
        );

        setSearchUsers(filtered);
      }
    } catch (error) {
      console.error("Search users error:", error);
    }
  };

  const openChatWithUser = async (user) => {
    if (!currentUser || !user?.uid) return;

    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:5000/chat/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          currentUid: currentUser.uid,
          targetUid: user.uid
        })
      });

      const data = await response.json();

      if (data.success) {
        setSearchTerm("");
        setSearchUsers([]);
        await fetchConversations();
        navigate(`/app/messages/${data.chat.chatId}`);
      } else {
        alert(data.message || "Unable to open chat");
      }
    } catch (error) {
      console.error("Create chat error:", error);
      alert("Backend error while opening chat");
    } finally {
      setLoading(false);
    }
  };

  const getLastMessageText = (conversation) => {
    const lastMessage = conversation.lastMessage;

    if (!lastMessage) return "No messages yet";

    if (lastMessage.messageType === "post") {
      return "Shared a post";
    }

    return lastMessage.text || "Message";
  };

  return (
    <div className="w-full flex flex-col h-full min-h-0 flex-shrink-0 bg-white">
      <div className="flex items-center justify-between px-6 py-6 border-b border-[#dbdbdb] flex-shrink-0">
        <h1 className="text-[20px] font-bold text-[#262626]">
          {currentUser?.displayName ||
            currentUser?.email?.split("@")[0] ||
            "Instagram"}
        </h1>
      </div>

      <div className="px-4 py-3 flex-shrink-0">
        <div className="bg-[#efefef] rounded-[10px] flex items-center px-4 py-2">
          <input
            type="text"
            placeholder="Search users to message"
            className="bg-transparent outline-none text-sm w-full placeholder-[#8e8e8e]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="px-4 pb-2 flex-shrink-0">
        <h2 className="text-[16px] font-semibold text-[#262626]">
          {searchTerm.trim() ? "Search results" : "Messages"}
        </h2>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {searchTerm.trim() ? (
          searchUsers.length === 0 ? (
            <div className="flex items-center justify-center h-full px-4">
              <p className="text-sm text-[#8e8e8e] text-center">
                {loading ? "Loading..." : "No users found"}
              </p>
            </div>
          ) : (
            searchUsers.map((user) => {
              const profilePic =
                user.profilePicUrl || user.profilePic || defaultPic;

              return (
                <button
                  key={user.uid}
                  onClick={() => openChatWithUser(user)}
                  className="flex items-center gap-3 w-full px-4 py-3 hover:bg-[#fafafa] transition"
                >
                  <img
                    src={profilePic}
                    alt=""
                    className="w-[56px] h-[56px] rounded-full object-cover"
                  />

                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm font-semibold text-[#262626] truncate">
                      {user.username || "user"}
                    </div>

                    <div className="text-sm text-[#8e8e8e] truncate">
                      {user.name || user.email || "Instagram user"}
                    </div>
                  </div>
                </button>
              );
            })
          )
        ) : conversations.length === 0 ? (
          <div className="flex items-center justify-center h-full px-4">
            <p className="text-sm text-[#8e8e8e] text-center">
              No conversations yet. Search a user to start messaging.
            </p>
          </div>
        ) : (
          conversations.map((conversation) => {
            const otherUser = conversation.otherUser || {};
            const profilePic =
              otherUser.profilePicUrl || otherUser.profilePic || defaultPic;

            const unreadCount = conversation.unreadCount || 0;
            const isUnread = unreadCount > 0;
            const isActive = conversationId === conversation.chatId;

            return (
              <button
                key={conversation.chatId}
                onClick={() => navigate(`/app/messages/${conversation.chatId}`)}
                className={`flex items-center gap-3 w-full px-4 py-3 hover:bg-[#fafafa] transition ${
                  isActive ? "bg-[#efefef]" : ""
                }`}
              >
                <img
                  src={profilePic}
                  alt=""
                  className="w-[56px] h-[56px] rounded-full object-cover"
                />

                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`text-sm truncate ${
                        isUnread
                          ? "font-bold text-[#262626]"
                          : "font-semibold text-[#262626]"
                      }`}
                    >
                      {otherUser.username || "user"}
                    </div>

                    {isUnread && (
                      <div className="w-[9px] h-[9px] rounded-full bg-[#0095f6] flex-shrink-0" />
                    )}
                  </div>

                  <div
                    className={`text-sm truncate ${
                      isUnread
                        ? "font-semibold text-[#262626]"
                        : "text-[#8e8e8e]"
                    }`}
                  >
                    {getLastMessageText(conversation)}
                  </div>
                </div>

                {isUnread && (
                  <div className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#0095f6] text-white text-[11px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}