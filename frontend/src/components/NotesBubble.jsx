import React, { useContext } from 'react';
import { AppContext } from '../App';
import Avatar from './Avatar';

export default function NotesBubble() {
  const { currentUser } = useContext(AppContext);

  return (
    <div className="flex flex-col items-center px-4 py-2 flex-shrink-0">
      <div className="relative">
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-[#efefef] rounded-lg px-2 py-1 text-[10px] text-[#262626] whitespace-nowrap z-10 shadow-sm">
          {currentUser.noteText}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-[#efefef]"></div>
        </div>
        <Avatar src={currentUser.avatarUrl} username={currentUser.username} size={56} />
      </div>
      <span className="text-xs text-[#262626] mt-1">Your note</span>
    </div>
  );
}