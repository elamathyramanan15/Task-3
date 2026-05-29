import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppContext } from "../App";
import { auth } from "../firebase.js";
import {
  Home,
  Search,
  Compass,
  Send,
  Heart,
  PlusSquare,
  User,
  Menu,
  LogOut,
} from "lucide-react";

const InstagramIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

export default function Sidebar({
  isSearchOpen,
  setIsSearchOpen,
  isNotificationsOpen,
  setIsNotificationsOpen,
  unreadCount,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const { setIsCreatePostModalOpen } = useContext(AppContext);

  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [dmUnreadCount, setDmUnreadCount] = useState(0);
  const [currentUser, setCurrentUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser?.uid) return;

    fetchDmUnreadCount();

    const interval = setInterval(() => {
      fetchDmUnreadCount();
    }, 2500);

    return () => clearInterval(interval);
  }, [currentUser]);

  const fetchDmUnreadCount = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/chats/${currentUser.uid}`
      );

      const data = await response.json();

      if (data.success) {
        let totalUnread = 0;

        (data.chats || []).forEach((chat) => {
          totalUnread += chat.unreadCount || 0;
        });

        setDmUnreadCount(totalUnread);
      }
    } catch (error) {
      console.error("DM unread count error:", error);
    }
  };

  const toggleSearch = () => {
    setIsSearchOpen((prev) => !prev);
    setIsNotificationsOpen(false);
  };

  const toggleNotifications = () => {
    setIsNotificationsOpen((prev) => !prev);
    setIsSearchOpen(false);
  };

  const closeAll = () => {
    setIsSearchOpen(false);
    setIsNotificationsOpen(false);
  };

  const isDMRoute = location.pathname.startsWith("/app/messages");
  const isExploreRoute = location.pathname.startsWith("/app/explore");
  const isPanelOpen = isSearchOpen || isNotificationsOpen;

  const collapsed = isDMRoute || isPanelOpen || isExploreRoute;

  const navItems = [
    { label: "Home", Icon: Home, route: "/app/feed" },
    { label: "Search", Icon: Search, route: null },
    { label: "Explore", Icon: Compass, route: "/app/explore" },
    { label: "Messages", Icon: Send, route: "/app/messages" },
    { label: "Notifications", Icon: Heart, route: null },
    { label: "Create", Icon: PlusSquare, route: null },
    { label: "Profile", Icon: User, route: "/app/profile" },
  ];

  const isActive = (item) => {
    if (item.label === "Search") return isSearchOpen;
    if (item.label === "Notifications") return isNotificationsOpen;
    if (item.route) return location.pathname.startsWith(item.route);

    return false;
  };

  const handleItemClick = (item) => {
    if (item.label === "Create") {
      setIsCreatePostModalOpen(true);
      closeAll();
    } else if (item.label === "Search") {
      toggleSearch();
    } else if (item.label === "Notifications") {
      toggleNotifications();
    } else if (item.route) {
      navigate(item.route);
      closeAll();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
    setIsMoreOpen(false);
  };

  return (
    <aside
      className={`
        h-screen border-r flex flex-col py-6 px-3
        flex-shrink-0 transition-all duration-300
        ${collapsed ? "w-[72px]" : "w-[244px]"}
        bg-sidebar border-color text-primary
      `}
    >
      <div className={`w-full flex ${collapsed ? "justify-center" : "px-3"} mb-6`}>
        {collapsed ? (
          <button
            onClick={() => {
              navigate("/app/feed");
              closeAll();
            }}
            className="w-10 h-10 flex items-center justify-center hover:bg-hover rounded-lg cursor-pointer transition-colors"
            title="Instagram"
          >
            <InstagramIcon className="w-7 h-7 text-primary" />
          </button>
        ) : (
          <button
            onClick={() => {
              navigate("/app/feed");
              closeAll();
            }}
            className="cursor-pointer font-bold text-xl text-primary select-none text-left w-full"
          >
            Instagram
          </button>
        )}
      </div>

      <nav className="flex flex-col gap-1 w-full">
        {navItems.map((item) => {
          const Icon = item.Icon;
          const active = isActive(item);
          const isNotifItem = item.label === "Notifications";
          const isMessageItem = item.label === "Messages";

          return (
            <button
              key={item.label}
              onClick={() => handleItemClick(item)}
              title={item.label}
              className={`
                relative flex items-center gap-4 rounded-lg
                hover:bg-hover transition-colors w-full cursor-pointer
                ${collapsed ? "w-12 h-12 justify-center mx-auto" : "px-3 py-3"}
                ${active ? "font-bold text-primary bg-hover" : "font-normal text-secondary"}
              `}
            >
              <div className="relative flex-shrink-0">
                <Icon strokeWidth={active ? 2.5 : 1.8} className="w-6 h-6" />

                {isMessageItem && dmUnreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-[5px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                    {dmUnreadCount > 9 ? "9+" : dmUnreadCount}
                  </span>
                )}

                {isNotifItem && unreadCount > 0 && !isNotificationsOpen && (
                  <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-[5px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </div>

              {!collapsed && <span className="text-sm">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto px-1 relative">
        <button
          title="More"
          onClick={() => setIsMoreOpen((prev) => !prev)}
          className={`
            flex items-center gap-4 rounded-lg hover:bg-hover
            transition-colors w-full cursor-pointer text-primary font-normal
            ${collapsed ? "w-12 h-12 justify-center mx-auto" : "px-3 py-3"}
          `}
        >
          <Menu strokeWidth={1.8} className="w-6 h-6 flex-shrink-0" />
          {!collapsed && <span className="text-sm">More</span>}
        </button>

        {isMoreOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMoreOpen(false)}
          >
            <div
              className="fixed bottom-24 left-4 z-50 w-[260px] rounded-[16px] border border-color bg-secondary p-2 shadow-2xl animate-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-primary transition-colors hover:bg-hover"
              >
                <LogOut className="h-5 w-5 text-[#262626] dark:text-white" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}