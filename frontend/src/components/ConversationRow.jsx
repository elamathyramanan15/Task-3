import React from "react";
import defaultPic from "../assets/users/empty_dp.jpeg";

export default function ConversationRow({
  conversation,
  otherUser,
  isActive,
  onClick,
}) {
  const lastMessage =
    conversation.lastMessage || null;

  const profilePic =
    otherUser?.profilePicUrl ||
    otherUser?.profilePic ||
    defaultPic;

  return (
    <button
      onClick={onClick}
      className={`flex items-center w-full px-4 py-3 gap-3 transition-colors ${
        isActive
          ? "bg-[#efefef]"
          : "hover:bg-[#fafafa]"
      }`}
    >
      <img
        src={profilePic}
        alt=""
        className="w-[44px] h-[44px] rounded-full object-cover"
      />

      <div className="flex-1 min-w-0 text-left">
        <span className="text-sm font-semibold text-[#262626] block truncate">
          {otherUser?.username || "user"}
        </span>

        <span className="text-sm text-[#8e8e8e] block truncate">
          {lastMessage?.text ||
            "No messages yet"}
        </span>
      </div>
    </button>
  );
}