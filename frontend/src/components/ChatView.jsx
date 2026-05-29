import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { auth } from "../firebase.js";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import defaultPic from "../assets/users/empty_dp.jpeg";

export default function ChatView() {
  const { conversationId } = useParams();

  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [messages, setMessages] = useState([]);
  const [chat, setChat] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (conversationId && currentUser) {
      fetchChat();
      fetchMessages();
      markMessagesSeen();

      const interval = setInterval(() => {
        fetchMessages();
        markMessagesSeen();
      }, 2500);

      return () => clearInterval(interval);
    }
  }, [conversationId, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);

  const fetchChat = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/chat/${conversationId}`
      );

      const data = await response.json();

      if (data.success) {
        setChat(data.chat);
      }
    } catch (error) {
      console.error("Fetch chat error:", error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/chat/${conversationId}/messages`
      );

      const data = await response.json();

      if (data.success) {
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error("Fetch messages error:", error);
    }
  };

  const markMessagesSeen = async () => {
    try {
      await fetch(
        `http://127.0.0.1:5000/chat/${conversationId}/seen`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            uid: currentUser.uid
          })
        }
      );
    } catch (error) {
      console.error("Seen update error:", error);
    }
  };

  if (!conversationId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full bg-white">
        <div className="border-2 border-[#262626] rounded-full p-4 mb-4">
          <svg
            aria-label="Messages"
            fill="currentColor"
            height="48"
            viewBox="0 0 24 24"
            width="48"
          >
            <path d="M12.003 2.001a9.705 9.705 0 1 1 0 19.4 9.705 9.705 0 0 1 0-19.4Z"></path>
          </svg>
        </div>

        <h2 className="text-xl font-light text-[#262626] mb-1">
          Your messages
        </h2>

        <p className="text-sm text-[#8e8e8e]">
          Send private photos and messages to a friend.
        </p>
      </div>
    );
  }

  const otherUser = chat?.users?.find(
    (user) => user.uid !== currentUser?.uid
  );

  const profilePic =
    otherUser?.profilePicUrl ||
    otherUser?.profilePic ||
    defaultPic;

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-white">
      <div className="flex items-center px-4 py-3 border-b border-[#dbdbdb] gap-3 flex-shrink-0">
        <img
          src={profilePic}
          alt=""
          className="w-[44px] h-[44px] rounded-full object-cover"
        />

        <div>
          <div className="text-sm font-semibold text-[#262626]">
            {otherUser?.username || "user"}
          </div>

          <div className="text-xs text-[#8e8e8e]">
            Active now
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 bg-white min-h-0">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <img
              src={profilePic}
              alt=""
              className="w-[96px] h-[96px] rounded-full object-cover"
            />

            <h3 className="text-xl font-semibold text-[#262626] mt-4">
              {otherUser?.username || "user"}
            </h3>

            <p className="text-sm text-[#8e8e8e] mt-1">
              Instagram
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.messageId}
              message={message}
              currentUser={currentUser}
            />
          ))
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="flex-shrink-0">
        <MessageInput
          currentUser={currentUser}
          conversationId={conversationId}
          fetchMessages={fetchMessages}
        />
      </div>
    </div>
  );
}