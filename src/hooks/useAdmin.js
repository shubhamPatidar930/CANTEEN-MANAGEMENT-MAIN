import { useState, useEffect } from 'react';
import { ref, get } from 'firebase/database';
import { database } from '../firebase';
import { useAuth } from '../AuthContext';

const useAdmin = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (currentUser) {
        const adminRef = ref(database, `admins/${currentUser.uid}`);
        try {
          console.log('[useAdmin] currentUser:', currentUser);
          const snapshot = await get(adminRef);
          console.log('[useAdmin] admins snapshot for uid', currentUser.uid, snapshot.val());
          setIsAdmin(snapshot.exists());
        } catch (error) {
          console.error('Error checking admin status:', error);
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
  }, [currentUser]);

  return isAdmin;
};

export default useAdmin;
