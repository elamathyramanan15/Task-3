import React from "react";
import defaultPic from "../../assets/users/empty_dp.jpeg";

export default function FollowerNotesBubble({ follower }) {
  const truncatedNote = follower.note_text
    ? follower.note_text.length > 15
      ? follower.note_text.substring(0, 15) + "..."
      : follower.note_text
    : null;

  const profilePic = follower.profile_pic_url || defaultPic;

  return (
    <div className="flex flex-col items-center px-4 py-2 flex-shrink-0 cursor-pointer">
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
        {follower.username}
      </span>
    </div>
  );
}