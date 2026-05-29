import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../App';
import Avatar from './Avatar';

export default function MessageRequests() {
  const { messageRequests, users } = useContext(AppContext);
  const navigate = useNavigate();

  return (
    <div className="flex flex-1 h-full">
      <div className="w-[280px] border-r border-[#dbdbdb] flex flex-col flex-shrink-0">
        <div className="flex items-center px-4 py-4 border-b border-[#dbdbdb] gap-3">
          <button onClick={() => navigate('/app/messages')} className="text-[#262626] hover:text-[#8e8e8e]">
            <svg aria-label="Back" fill="currentColor" height="24" viewBox="0 0 24 24" width="24"><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="2" x2="22" y1="12" y2="12"></line><polyline fill="none" points="9.286 4.714 2 12 9.286 19.286" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></polyline></svg>
          </button>
          <h1 className="text-xl font-bold text-[#262626]">Message requests</h1>
        </div>

        <button onClick={() => navigate('/app/messages/requests/hidden')} className="flex items-center justify-between px-4 py-3 hover:bg-[#fafafa] transition-colors border-b border-[#dbdbdb]">
          <span className="text-sm font-semibold text-[#262626]">Hidden Requests</span>
          <svg aria-label="Right" fill="currentColor" height="16" viewBox="0 0 24 24" width="16"><polyline fill="none" points="8 4 18 12 8 20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></polyline></svg>
        </button>

        <div className="flex-1 overflow-y-auto">
          {messageRequests.length === 0 ? (
            <div className="flex items-center justify-center h-full px-4">
              <p className="text-sm text-[#8e8e8e] text-center">Chats will appear here after you send or receive a message</p>
            </div>
          ) : (
            messageRequests.map(req => {
              const user = users.find(u => u.id === req.fromUserId);
              if (!user) return null;
              return (
                <div key={req.id} className="flex items-center px-4 py-3 gap-3 hover:bg-[#fafafa] transition-colors">
                  <Avatar src={user.avatarUrl} username={user.username} fullName={user.fullName} size={44} />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-semibold text-[#262626] block">{user.username}</span>
                    <span className="text-sm text-[#8e8e8e] block truncate">{req.preview}</span>
                  </div>
                  <span className="text-xs text-[#8e8e8e] flex-shrink-0">{new Date(req.timestamp).toLocaleDateString()}</span>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-3 border-t border-[#dbdbdb]">
          <button className="text-sm text-[#0095f6] font-semibold hover:text-[#1877f2]">
            Delete all {messageRequests.length}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <svg aria-label="Requests" fill="currentColor" height="48" viewBox="0 0 24 24" width="48" className="text-[#262626] mb-4"><path d="M19.5 2h-15A2.5 2.5 0 0 0 2 4.5v15A2.5 2.5 0 0 0 4.5 22h15a2.5 2.5 0 0 0 2.5-2.5v-15A2.5 2.5 0 0 0 19.5 2ZM7 6.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm10 11H7v-2l2.5-3 1.5 1.5 3.5-4.5 2.5 3v5Z" fillRule="evenodd"></path></svg>
        <h2 className="text-xl font-light text-[#262626] mb-2">Message requests</h2>
        <p className="text-sm text-[#8e8e8e] text-center max-w-sm">
          These messages are from people you've restricted or don't follow. They won't know you viewed their request until you allow them to message you.
        </p>
      </div>
    </div>
  );
}