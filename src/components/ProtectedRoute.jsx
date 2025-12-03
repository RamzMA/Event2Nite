import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../auth/AuthContext';

const collectionForRole = (role) => (role === 'manager' ? 'managerPriv' : 'adminPriv');

const ProtectedRoute = ({ children, role = 'admin' }) => {
  const { user, loading: authLoading } = useAuth();
  const [checking, setChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const db = getFirestore();
  const targetCollection = useMemo(() => collectionForRole(role), [role]);

  useEffect(() => {
    let cancelled = false;

    const verifyAccess = async () => {
      if (authLoading) return;
      if (!user) {
        if (!cancelled) {
          setHasAccess(false);
          setChecking(false);
        }
        return;
      }

      setChecking(true);

      try {
        const q = query(collection(db, targetCollection), where('email', '==', user.email));
        const snap = await getDocs(q);
        if (!cancelled) {
          setHasAccess(!snap.empty);
          setChecking(false);
        }
      } catch (error) {
        console.error('Failed to verify access', error);
        if (!cancelled) {
          setHasAccess(false);
          setChecking(false);
        }
      }
    };

    verifyAccess();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, db, targetCollection]);

  if (authLoading || checking) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return hasAccess ? children : <Navigate to="/" replace />;
};

export default ProtectedRoute;