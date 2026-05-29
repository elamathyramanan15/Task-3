import React, { useState } from "react";

export default function MessageInput({
  currentUser,
  conversationId,
  fetchMessages,
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!text.trim() || !currentUser) return;

    try {
      setSending(true);

      const response = await fetch("http://127.0.0.1:5000/message/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chatId: conversationId,
          senderId: currentUser.uid,
          text: text.trim()
        })
      });

      const data = await response.json();

      if (data.success) {
        setText("");
        fetchMessages();
      } else {
        alert(data.message || "Message not sent");
      }
    } catch (error) {
      console.error("Send message error:", error);
      alert("Backend error while sending message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex items-center px-4 py-3 border-t border-[#dbdbdb] gap-3">
      <svg
        aria-label="Emoji"
        fill="currentColor"
        height="24"
        viewBox="0 0 24 24"
        width="24"
        className="text-[#262626] cursor-pointer flex-shrink-0"
      >
        <path d="M15.83 10.997a1.167 1.167 0 1 0 1.167 1.167 1.167 1.167 0 0 0-1.167-1.167Zm-6.5 1.167a1.167 1.167 0 1 0-1.166 1.167 1.167 1.167 0 0 0 1.166-1.167ZM12 .503a11.5 11.5 0 1 0 11.5 11.5A11.513 11.513 0 0 0 12 .503Z"></path>
      </svg>

      <input
        type="text"
        placeholder="Message..."
        className="flex-1 outline-none text-sm bg-transparent placeholder-[#8e8e8e]"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
      />

      {text.trim() && (
        <button
          onClick={handleSend}
          disabled={sending}
          className="text-[#0095f6] font-semibold text-sm flex-shrink-0 hover:text-[#1877f2]"
        >
          {sending ? "Sending..." : "Send"}
        </button>
      )}
    </div>
  );
}