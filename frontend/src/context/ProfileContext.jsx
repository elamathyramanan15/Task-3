import { createContext, useContext, useState } from "react";
import defaultPic from "../assets/users/empty_dp.jpeg";

const ProfileContext = createContext();

export function ProfileProvider({ children }) {
  const [profileData, setProfileData] = useState({
    username: "poojarumugam2026",
    name: "Pooja",
    bio: "",
    gender: "Prefer not to say",
    website: "",
    photo: defaultPic,
  });

  const updateProfile = (newData) => {
    setProfileData((prev) => ({ ...prev, ...newData }));
  };

  return (
    <ProfileContext.Provider value={{ profileData, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  return useContext(ProfileContext);
}