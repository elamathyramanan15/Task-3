import React from "react";

export default function MessageBubble({
  message,
  currentUser,
}) {
  const isSent = message.senderId === currentUser.uid;

  const timeStr = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const sharedPost = message.sharedPost;

  return (
    <div
      className={`group flex ${
        isSent ? "justify-end" : "justify-start"
      } mb-2 px-4`}
    >
      <div
        className={`relative max-w-[65%] text-sm ${
          isSent ? "items-end" : "items-start"
        } flex flex-col`}
      >
        {message.messageType === "post" && sharedPost ? (
          <div
            className={`rounded-[18px] overflow-hidden border border-[#dbdbdb] bg-white ${
              isSent ? "rounded-br-[4px]" : "rounded-bl-[4px]"
            }`}
            style={{ width: "240px" }}
          >
            <div className="flex items-center gap-2 px-3 py-2">
              <img
                src={sharedPost.userProfile}
                alt=""
                className="w-7 h-7 rounded-full object-cover"
              />

              <span className="text-sm font-semibold text-[#262626]">
                {sharedPost.username || "user"}
              </span>
            </div>

            {sharedPost.mediaType === "video" ? (
              <video
                src={sharedPost.mediaUrl}
                controls
                className="w-full h-[240px] object-cover bg-black"
              />
            ) : (
              <img
                src={sharedPost.mediaUrl}
                alt=""
                className="w-full h-[240px] object-cover"
              />
            )}

            {sharedPost.caption && (
              <div className="px-3 py-2 text-sm text-[#262626]">
                <b>{sharedPost.username}</b> {sharedPost.caption}
              </div>
            )}
          </div>
        ) : (
          <div
            className={`relative max-w-full px-3 py-2 text-sm ${
              isSent
                ? "bg-[#262626] text-white rounded-[18px_18px_4px_18px]"
                : "bg-[#efefef] text-[#262626] rounded-[18px_18px_18px_4px]"
            }`}
          >
            <p>{message.text}</p>
          </div>
        )}

        <div
          className={`absolute hidden group-hover:block bg-[#262626] text-white text-[10px] px-2 py-1 rounded shadow-lg whitespace-nowrap ${
            isSent ? "right-0 -top-7" : "left-0 -top-7"
          }`}
        >
          {timeStr}
        </div>
      </div>
    </div>
  );
}