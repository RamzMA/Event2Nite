import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';

const ProtectedRoute = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(null);
  const db = getFirestore();
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const q = query(collection(db, 'adminPriv'), where('email', '==', user.email));
        const querySnapshot = await getDocs(q);
        setIsAdmin(!querySnapshot.empty);
      } else {
        setIsAdmin(false);
      }
    });
    return unsubscribe;
  }, [db, auth]);

  if (isAdmin === null) {
    return <div>Loading...</div>;
  }

  return isAdmin ? children : <Navigate to="/" replace />;
};

export default ProtectedRoute;