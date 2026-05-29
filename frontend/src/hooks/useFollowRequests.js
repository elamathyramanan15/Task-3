import { useState, useCallback } from 'react';

// TODO: replace with API call
const dummyRequests = [
  { id: 1, username: 'chanpillu', fullName: 'Chan', avatarColor: '#f59e0b' },
  { id: 2, username: 'dinesh_moorthi24', fullName: 'Dinesh', avatarColor: '#10b981' },
  { id: 3, username: 'easwaren.k', fullName: 'Easwaren Karthikeyan', avatarColor: '#6366f1' },
  { id: 4, username: 'manoranjith_11', fullName: 'மனோ ரஞ்சித்', avatarColor: '#f43f5e' },
  { id: 5, username: 'pravin_manoharan', fullName: 'PRAVIN KUMAR', avatarColor: '#0ea5e9' },
  { id: 6, username: 'levin_raj_', fullName: 'Levin', avatarColor: '#8b5cf6' },
];

export function useFollowRequests() {
  // TODO: replace with API call
  const [requests, setRequests] = useState(dummyRequests);

  const confirmRequest = useCallback((id) => {
    setRequests((prev) => prev.filter((req) => req.id !== id));
    // TODO: replace with API call — POST /api/follow-requests/{id}/confirm
  }, []);

  const deleteRequest = useCallback((id) => {
    setRequests((prev) => prev.filter((req) => req.id !== id));
    // TODO: replace with API call — DELETE /api/follow-requests/{id}
  }, []);

  return { requests, confirmRequest, deleteRequest };
}