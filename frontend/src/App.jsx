import React, { useState, createContext, useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase.js';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ConfirmPage from './pages/ConfirmPage';
import ForgotPasswordFindPage from './pages/ForgotPasswordFindPage';
import ForgotPasswordVerifyPage from './pages/ForgotPasswordVerifyPage';
import ForgotPasswordLoginPage from './pages/ForgotPasswordLoginPage';

import FeedPage from './pages/FeedPage';
import MessagesPage from './pages/MessagesPage';
import SearchPage from './pages/SearchPage';
import ExplorePage from './pages/ExplorePage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import UserProfilePage from './pages/UserProfilePage';

import Sidebar from './components/Sidebar';
import SearchPanel from './components/Search/SearchPanel';
import NotificationPanel from './components/NotificationPanel';
import FollowRequestsPanel from './components/FollowRequests/FollowRequestsPanel';
import CreatePostModal from './components/common/CreatePostModal';

import useNotifications from './hooks/useNotifications';
import defaultPic from './assets/users/empty_dp.jpeg';

export const AppContext = createContext();

export function useProfile() {
  return useContext(AppContext);
}

function ProtectedRoute({ children }) {
  const isAuthenticated = !!localStorage.getItem('token');
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

function AppShell() {
  const [conversations, setConversations] = useState([]);
  const [messageRequests, setMessageRequests] = useState([]);

  const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);
  const [isNewMessageModalOpen, setIsNewMessageModalOpen] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isFollowRequestsOpen, setIsFollowRequestsOpen] = useState(false);

  const [firebaseUser, setFirebaseUser] = useState(auth.currentUser);

  const [currentUser, setCurrentUser] = useState({
    id: '',
    username: '',
    fullName: '',
    avatarUrl: defaultPic,
  });

  const [users] = useState([]);

  const [profileData, setProfileData] = useState({
    username: '',
    name: '',
    bio: '',
    gender: 'Prefer not to say',
    website: '',
    photo: '',
    followersCount: 0,
    followingCount: 0,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);

      if (user) {
        fetchCurrentProfile(user);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchCurrentProfile = async (user) => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/user/${user.uid}`);
      const data = await response.json();

      if (data.success) {
        const backendUser = data.user;

        const finalUsername =
          backendUser.username ||
          user.displayName ||
          user.email?.split('@')[0] ||
          'instagram_user';

        const finalName =
          backendUser.name ||
          user.displayName ||
          finalUsername;

        const finalPhoto =
          backendUser.profilePicUrl ||
          backendUser.profilePic ||
          '';

        setCurrentUser({
          id: user.uid,
          uid: user.uid,
          username: finalUsername,
          fullName: finalName,
          avatarUrl: finalPhoto || defaultPic,
        });

        setProfileData({
          username: finalUsername,
          name: finalName,
          bio: backendUser.bio || '',
          gender: backendUser.gender || 'Prefer not to say',
          website: backendUser.website || '',
          photo: finalPhoto,
          followersCount: backendUser.followersCount || 0,
          followingCount: backendUser.followingCount || 0,
        });
      }
    } catch (error) {
      console.error('Fetch current profile error:', error);
    }
  };

  const updateProfile = (newData) => {
    setProfileData((prev) => ({
      ...prev,
      ...newData,
    }));

    setCurrentUser((prev) => ({
      ...prev,
      username: newData.username || prev.username,
      fullName: newData.name || prev.fullName,
      avatarUrl: newData.photo || prev.avatarUrl,
    }));
  };

  const {
    grouped,
    activeFilter,
    setActiveFilter,
    markAsRead,
    markAllAsRead,
    toggleFollow,
    unreadCount,
    updateFollowStatus,
  } = useNotifications();

  const handleToggleSearch = (isOpen) => {
    setIsSearchOpen(isOpen);

    if (isOpen) {
      setIsNotificationsOpen(false);
      setIsFollowRequestsOpen(false);
    }
  };

  const handleToggleNotifications = (isOpen) => {
    setIsNotificationsOpen(isOpen);
    setIsFollowRequestsOpen(false);

    if (isOpen) {
      setIsSearchOpen(false);
    }
  };

  const isPanelOpen =
    isSearchOpen ||
    isNotificationsOpen ||
    isFollowRequestsOpen;

  const sidebarWidth = isPanelOpen ? 72 : 244;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        firebaseUser,
        users,
        conversations,
        setConversations,
        messageRequests,
        setMessageRequests,
        isCreatePostModalOpen,
        setIsCreatePostModalOpen,
        isNewMessageModalOpen,
        setIsNewMessageModalOpen,
        profileData,
        updateProfile,
        fetchCurrentProfile,
      }}
    >
      <div
        className="flex h-screen w-screen overflow-hidden bg-primary text-primary"
        style={{
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        <Sidebar
          isSearchOpen={isSearchOpen}
          setIsSearchOpen={handleToggleSearch}
          isNotificationsOpen={isNotificationsOpen || isFollowRequestsOpen}
          setIsNotificationsOpen={handleToggleNotifications}
          unreadCount={unreadCount}
        />

        <SearchPanel isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

        <NotificationPanel
          isOpen={isNotificationsOpen && !isFollowRequestsOpen}
          onClose={() => {
            setIsNotificationsOpen(false);
            setIsFollowRequestsOpen(false);
          }}
          grouped={grouped}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
          markAsRead={markAsRead}
          markAllAsRead={markAllAsRead}
          toggleFollow={toggleFollow}
          updateFollowStatus={updateFollowStatus}
          sidebarWidth={sidebarWidth}
          onFollowRequestsClick={() => setIsFollowRequestsOpen(true)}
        />

        <FollowRequestsPanel
          isOpen={isFollowRequestsOpen}
          onClose={() => {
            setIsFollowRequestsOpen(false);
            setIsNotificationsOpen(false);
          }}
          onBack={() => setIsFollowRequestsOpen(false)}
        />

        <CreatePostModal
          isOpen={isCreatePostModalOpen}
          onClose={() => setIsCreatePostModalOpen(false)}
        />

        <main
          className="flex-1 overflow-y-auto overflow-x-hidden transition-all duration-300 bg-primary"
          style={{
            marginLeft: isPanelOpen ? '397px' : '0px',
          }}
        >
          <Routes>
            <Route path="/" element={<Navigate to="/feed" replace />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/messages/*" element={<MessagesPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/user/:uid" element={<UserProfilePage />} />
            <Route path="/edit-profile" element={<EditProfilePage />} />
          </Routes>
        </main>
      </div>
    </AppContext.Provider>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/confirm" element={<ConfirmPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordFindPage />} />
        <Route path="/forgot-password/verify" element={<ForgotPasswordVerifyPage />} />
        <Route path="/forgot-password/login" element={<ForgotPasswordLoginPage />} />

        <Route
          path="/app/*"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}