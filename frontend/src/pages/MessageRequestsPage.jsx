import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import MessageSidebar from "../components/MessageSidebar";

export default function MessageRequestsPage() {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      {/* Far left — Collapsible Sidebar */}
      <Sidebar />

      {/* Middle — Message sidebar */}
      <MessageSidebar
        headerTitle="Message requests"
        onBack={() => navigate("/app/messages")}
        bottomContent={
          <button className="text-red-500 text-sm font-medium cursor-pointer hover:text-red-600 transition-colors">
            Delete all 0
          </button>
        }
      >
        {/* Hidden Requests row */}
        <button
          onClick={() => navigate("/app/messages/requests/hidden")}
          className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-700"
            >
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" x2="22" y1="2" y2="22" />
            </svg>
            <span className="text-sm font-medium text-gray-900">
              Hidden Requests
            </span>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-gray-400"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>

        {/* Empty state */}
        <div className="flex flex-col items-center justify-center py-16 px-8">
          <p className="text-sm text-gray-400 text-center leading-relaxed">
            Chats will appear here after you send or receive a message
          </p>
        </div>
      </MessageSidebar>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white">
        <div className="w-24 h-24 rounded-full border-[1.5px] border-gray-900 flex items-center justify-center mb-5">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-gray-900"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>

        <h2 className="font-bold text-xl text-gray-900 mb-2">
          Message requests
        </h2>
        <p className="text-sm text-gray-500 text-center max-w-[320px] leading-relaxed">
          These messages are from people you've restricted or don't follow. They
          won't know you viewed their request until you allow them to message you.
        </p>
      </div>
    </div>
  );
}