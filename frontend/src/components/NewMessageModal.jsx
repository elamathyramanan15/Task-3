import React, {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import { auth } from "../firebase.js";

import defaultPic from "../assets/users/empty_dp.jpeg";

export default function NewMessageModal({
  onClose,
}) {
  const navigate = useNavigate();

  const currentUser =
    auth.currentUser;

  const [searchTerm, setSearchTerm] =
    useState("");

  const [users, setUsers] =
    useState([]);

  const [selectedUser, setSelectedUser] =
    useState(null);

  useEffect(() => {
    if (searchTerm.trim()) {
      searchUsers();
    } else {
      setUsers([]);
    }
  }, [searchTerm]);

  const searchUsers =
    async () => {
      try {
        const response =
          await fetch(
            `http://127.0.0.1:5000/users/search?q=${searchTerm}`
          );

        const data =
          await response.json();

        if (data.success) {
          const filtered =
            data.users.filter(
              (u) =>
                u.uid !==
                currentUser.uid
            );

          setUsers(filtered);
        }
      } catch (error) {
        console.error(
          "Search users error:",
          error
        );
      }
    };

  const handleCreateChat =
    async () => {
      if (!selectedUser)
        return;

      try {
        const response =
          await fetch(
            "http://127.0.0.1:5000/chat/create",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                currentUid:
                  currentUser.uid,
                targetUid:
                  selectedUser.uid,
              }),
            }
          );

        const data =
          await response.json();

        if (data.success) {
          onClose();

          navigate(
            `/app/messages/${data.chat.chatId}`
          );
        }
      } catch (error) {
        console.error(
          "Create chat error:",
          error
        );
      }
    };

  return (
    <div
      className="fixed inset-0 bg-[rgba(0,0,0,0.65)] flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl w-[400px] shadow-xl flex flex-col max-h-[80vh]"
        onClick={(e) =>
          e.stopPropagation()
        }
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#dbdbdb] relative">
          <h2 className="text-lg font-semibold text-[#262626] absolute left-1/2 transform -translate-x-1/2">
            New message
          </h2>

          <button
            onClick={onClose}
            className="ml-auto text-[#262626]"
          >
            ✕
          </button>
        </div>

        {/* SEARCH */}
        <div className="flex items-center px-4 py-3 border-b border-[#dbdbdb]">
          <span className="text-sm font-semibold mr-3">
            To:
          </span>

          <input
            type="text"
            autoFocus
            placeholder="Search..."
            className="flex-1 outline-none text-sm"
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(
                e.target.value
              )
            }
          />
        </div>

        {/* USERS */}
        <div className="flex-1 overflow-y-auto min-h-[300px]">
          {users.map((user) => {
            const profilePic =
              user.profilePicUrl ||
              user.profilePic ||
              defaultPic;

            const selected =
              selectedUser?.uid ===
              user.uid;

            return (
              <button
                key={user.uid}
                onClick={() =>
                  setSelectedUser(
                    user
                  )
                }
                className={`flex items-center w-full px-4 py-3 gap-3 hover:bg-[#fafafa] ${
                  selected
                    ? "bg-[#efefef]"
                    : ""
                }`}
              >
                <img
                  src={profilePic}
                  alt=""
                  className="w-[44px] h-[44px] rounded-full object-cover"
                />

                <div className="flex-1 text-left">
                  <div className="text-sm font-semibold text-[#262626]">
                    {user.username}
                  </div>

                  <div className="text-sm text-[#8e8e8e]">
                    {user.name ||
                      user.email}
                  </div>
                </div>
              </button>
            );
          })}

          {searchTerm &&
            users.length === 0 && (
              <div className="flex items-center justify-center h-40 text-sm text-[#8e8e8e]">
                No users found
              </div>
            )}
        </div>

        {/* BUTTON */}
        <div className="px-4 py-3 border-t border-[#dbdbdb]">
          <button
            onClick={
              handleCreateChat
            }
            disabled={!selectedUser}
            className={`w-full py-2 rounded-lg text-sm font-semibold ${
              selectedUser
                ? "bg-[#0095f6] text-white"
                : "bg-[#0095f6]/40 text-white/60"
            }`}
          >
            Chat
          </button>
        </div>
      </div>
    </div>
  );
}