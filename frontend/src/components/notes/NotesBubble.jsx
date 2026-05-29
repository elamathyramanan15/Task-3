import React, { useEffect, useState } from "react";
import { auth } from "../../firebase.js";
import defaultPic from "../../assets/users/empty_dp.jpeg";

export default function NotesBubble({
  activeNote,
  noteView,
  setNoteView,
}) {
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [profilePic, setProfilePic] = useState(defaultPic);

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
      console.error("Fetch note profile image error:", error);
      setProfilePic(currentUser?.photoURL || defaultPic);
    }
  };

  const handleClick = () => {
    if (noteView !== "idle") return;

    if (activeNote) {
      setNoteView("profile-popup");
    } else {
      setNoteView("editor");
    }
  };

  const truncatedNote = activeNote
    ? activeNote.length > 15
      ? activeNote.substring(0, 15) + "..."
      : activeNote
    : null;

  return (
    <div
      className="flex flex-col items-center px-4 py-2 flex-shrink-0 cursor-pointer"
      onClick={handleClick}
    >
      <div className="relative">
        {truncatedNote && (
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-[#efefef] rounded-[12px_12px_0_12px] px-2 py-1 text-xs text-[#262626] whitespace-nowrap z-10 max-w-[120px] overflow-hidden text-ellipsis">
            {truncatedNote}
          </div>
        )}

        <img
          src={profilePic}
          alt=""
          className="w-[56px] h-[56px] rounded-full object-cover"
        />
      </div>

      <span className="text-xs text-[#262626] mt-1 max-w-[70px] overflow-hidden whitespace-nowrap text-ellipsis text-center">
        Your note
      </span>
    </div>
  );
}