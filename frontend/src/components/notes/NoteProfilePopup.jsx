import React, { useEffect, useRef, useState } from "react";
import { auth } from "../../firebase.js";
import defaultPic from "../../assets/users/empty_dp.jpeg";

const NOTE_AUDIENCE = [
  { value: "followers", label: "Followers you follow back" },
  { value: "close_friends", label: "Close friends" },
];

export default function NoteProfilePopup({
  activeNote,
  noteAudience,
  noteView,
  setNoteView,
  setActiveNote,
  fetchNotes,
}) {
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [profilePic, setProfilePic] = useState(defaultPic);
  const [username, setUsername] = useState("user");

  const ref = useRef(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (currentUser?.uid) {
      fetchCurrentUserProfile();
    }
  }, [currentUser]);

  useEffect(() => {
    if (noteView !== "profile-popup") return;

    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setNoteView("idle");
      }
    };

    document.addEventListener("mousedown", handler);

    return () => document.removeEventListener("mousedown", handler);
  }, [noteView, setNoteView]);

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

        setUsername(
          data.user.username ||
            data.user.name ||
            currentUser.displayName ||
            currentUser.email?.split("@")[0] ||
            "user"
        );
      }
    } catch (error) {
      console.error("Fetch note popup profile error:", error);
      setProfilePic(currentUser?.photoURL || defaultPic);
      setUsername(
        currentUser?.displayName ||
          currentUser?.email?.split("@")[0] ||
          "user"
      );
    }
  };

  if (noteView !== "profile-popup" || !activeNote) return null;

  const audienceLabel =
    NOTE_AUDIENCE.find((a) => a.value === noteAudience)?.label ||
    "Followers you follow back";

  const handleDelete = async () => {
    if (!currentUser) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/notes/${currentUser.uid}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (data.success) {
        setActiveNote(null);

        if (fetchNotes) {
          fetchNotes();
        }

        setNoteView("idle");
      } else {
        alert(data.message || "Failed to delete note");
      }
    } catch (error) {
      console.error("Delete note error:", error);
      alert("Server error while deleting note");
    }
  };

  const handleNewNote = () => {
    setNoteView("editor");
  };

  return (
    <div
      ref={ref}
      className="absolute left-[430px] top-[24px] z-30 bg-white border border-[#dbdbdb] rounded-2xl p-4 w-[260px] flex flex-col items-center shadow-xl"
    >
      <div className="bg-[#efefef] rounded-xl px-3 py-2 text-sm text-[#262626] text-center mb-4 w-full break-words">
        {activeNote}
      </div>

      <div className="mb-3">
        <img
          src={profilePic}
          alt=""
          className="w-[100px] h-[100px] rounded-full object-cover"
        />
      </div>

      <h3 className="text-[15px] font-bold text-[#262626] mb-1">
        {username}
      </h3>

      <p className="text-xs text-[#8e8e8e] mb-4">
        Shared with {audienceLabel}
      </p>

      <button
        onClick={handleNewNote}
        className="w-full bg-[#0095f6] text-white font-semibold py-2 rounded-lg text-sm mb-3 hover:bg-[#1877f2] transition-colors"
      >
        Leave a new note
      </button>

      <button
        onClick={handleDelete}
        className="text-sm text-[#262626] hover:opacity-70 cursor-pointer"
      >
        Delete note
      </button>
    </div>
  );
}