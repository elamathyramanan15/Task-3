export const currentUser = {
  id: "",
  username: "",
  fullName: "",
  avatarUrl: "",
  note: {
    text: null,
    audience: "followers",
    expiresAt: null
  }
};

export const NOTE_AUDIENCE = [
  { value: "followers", label: "Followers you follow back" },
  { value: "closeFriends", label: "Close Friends" }
];

export const EMOJI_SUGGESTIONS = ["😂","❤️","🔥","😍","🙏","👏","😭","💯","🥰","😊","✨","🎉","💀","😤","🤣","💪","👀","🫶","😅","🤩"];

export const users = [];

export const initialConversations = [];

export const initialMessageRequests = [];