import React, { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { auth } from "../firebase.js";

import ConversationList from "../components/ConversationList";
import ChatView from "../components/ChatView";

import NotesBubble from "../components/notes/NotesBubble";
import FollowerNotesBubble from "../components/notes/FollowerNotesBubble";
import NoteEditor from "../components/notes/NoteEditor";
import NoteProfilePopup from "../components/notes/NoteProfilePopup";

export default function MessagesPage() {
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [activeNote, setActiveNote] = useState(null);
  const [noteAudience, setNoteAudience] = useState("followers");
  const [noteView, setNoteView] = useState("idle");
  const [followerNotes, setFollowerNotes] = useState([]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchNotes();
    }
  }, [currentUser]);

  const fetchNotes = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/notes/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        setActiveNote(data.notes?.ownNote?.text || null);
        setNoteAudience(data.notes?.ownNote?.audience || "followers");
        setFollowerNotes(data.notes?.followingNotes || []);
      }
    } catch (error) {
      console.error("Fetch notes error:", error);
    }
  };

  return (
    <div className="flex h-full min-h-0 bg-white overflow-hidden">
      <div className="w-[350px] border-r border-[#dbdbdb] flex flex-col h-full min-h-0 flex-shrink-0 bg-white">
        <div className="border-b border-[#dbdbdb] flex-shrink-0">
          <div className="flex overflow-x-auto py-3 scrollbar-hide">
            <NotesBubble
              activeNote={activeNote}
              noteView={noteView}
              setNoteView={setNoteView}
            />

            {followerNotes.map((note) => (
              <FollowerNotesBubble
                key={note.uid}
                follower={{
                  user_id: note.uid,
                  username: note.username,
                  profile_pic_url: note.profilePicUrl,
                  note_text: note.text,
                }}
              />
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden">
          <ConversationList />
        </div>
      </div>

      <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
        {noteView === "editor" ? (
          <NoteEditor
            noteView={noteView}
            setNoteView={setNoteView}
            activeNote={activeNote}
            setActiveNote={setActiveNote}
            noteAudience={noteAudience}
            setNoteAudience={setNoteAudience}
            fetchNotes={fetchNotes}
          />
        ) : (
          <Routes>
            <Route path=":conversationId" element={<ChatView />} />
            <Route index element={<ChatView />} />
          </Routes>
        )}
      </div>

      <NoteProfilePopup
        activeNote={activeNote}
        noteAudience={noteAudience}
        noteView={noteView}
        setNoteView={setNoteView}
        setActiveNote={setActiveNote}
        fetchNotes={fetchNotes}
      />
    </div>
  );
}