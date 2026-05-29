import React, { useEffect, useState } from "react";
import { auth } from "../../firebase.js";
import defaultPic from "../../assets/users/empty_dp.jpeg";
import EmojiPicker from "./EmojiPicker";
import AudienceSelector from "./AudienceSelector";

const NOTE_AUDIENCE = [
  { value: "followers", label: "Followers you follow back" },
  { value: "close_friends", label: "Close friends" },
];

export default function NoteEditor({
  setNoteView,
  activeNote,
  setActiveNote,
  noteAudience,
  setNoteAudience,
  fetchNotes,
}) {
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [profilePic, setProfilePic] = useState(defaultPic);

  const [draft, setDraft] = useState(activeNote || "");
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAudience, setShowAudience] = useState(false);
  const [saving, setSaving] = useState(false);

  const audienceLabel =
    NOTE_AUDIENCE.find((a) => a.value === noteAudience)?.label ||
    "Followers you follow back";

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setDraft(activeNote || "");
  }, [activeNote]);

  useEffect(() => {
    if (currentUser?.uid) {
      fetchCurrentUserProfile();
    }
  }, [currentUser]);

  const fetchCurrentUserProfile = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/user/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        setProfilePic(
          data.user.profilePicUrl ||
            data.user.profilePic ||
            currentUser.photoURL ||
            defaultPic
        );
      }
    } catch (error) {
      console.error("Fetch note editor profile image error:", error);
      setProfilePic(currentUser?.photoURL || defaultPic);
    }
  };

  const handleShare = async () => {
    if (!draft.trim() || !currentUser) return;

    try {
      setSaving(true);

      const response = await fetch(
        `http://127.0.0.1:5000/notes/${currentUser.uid}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: draft.trim(),
            audience: noteAudience,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setActiveNote(draft.trim());

        if (fetchNotes) {
          fetchNotes();
        }

        setNoteView("idle");
      } else {
        alert(data.message || "Failed to save note");
      }
    } catch (error) {
      console.error("Save note error:", error);
      alert("Server error while saving note");
    } finally {
      setSaving(false);
    }
  };

  const handleEmojiSelect = (emoji) => {
    if (draft.length < 60) {
      setDraft((prev) => (prev + emoji).slice(0, 60));
    }

    setShowEmoji(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-white overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#dbdbdb] flex-shrink-0">
        <button
          onClick={() => setNoteView("idle")}
          className="text-[#262626] hover:text-[#8e8e8e]"
        >
          ✕
        </button>

        <h2 className="text-base font-bold text-[#262626]">
          New note
        </h2>

        <button
          onClick={handleShare}
          disabled={!draft.trim() || saving}
          className={`text-sm font-semibold ${
            draft.trim()
              ? "text-[#0095f6] cursor-pointer"
              : "text-[#b2dffc] cursor-default"
          }`}
        >
          {saving ? "Sharing..." : "Share"}
        </button>
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 relative px-4">
        <div className="w-[300px]">
          <textarea
            value={draft}
            onChange={(e) => {
              if (e.target.value.length <= 60) {
                setDraft(e.target.value);
              }
            }}
            placeholder="Try a fun fact..."
            className="w-full h-[80px] bg-[#efefef] rounded-xl p-3 text-center text-sm text-[#262626] outline-none resize-none placeholder-[#8e8e8e]"
            maxLength={60}
          />

          <div className="text-right text-xs text-[#8e8e8e] mt-1">
            {draft.length}/60
          </div>
        </div>

        <img
          src={profilePic}
          alt=""
          className="w-[96px] h-[96px] rounded-full object-cover"
        />

        <div className="relative">
          <button
            onClick={() => setShowEmoji(!showEmoji)}
            className="text-[#262626] hover:text-[#8e8e8e] p-1"
          >
            😊
          </button>

          <EmojiPicker
            isOpen={showEmoji}
            onClose={() => setShowEmoji(false)}
            onSelect={handleEmojiSelect}
          />
        </div>
      </div>

      <div className="relative px-4 py-4 border-t border-[#dbdbdb] flex justify-center flex-shrink-0">
        <button
          onClick={() => setShowAudience(!showAudience)}
          className="flex items-center gap-1 text-xs text-[#8e8e8e] hover:text-[#262626]"
        >
          Shared with {audienceLabel} ˅
        </button>

        <AudienceSelector
          isOpen={showAudience}
          onClose={() => setShowAudience(false)}
          audience={noteAudience}
          setAudience={setNoteAudience}
        />
      </div>
    </div>
  );
}