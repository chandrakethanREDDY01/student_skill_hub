import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  /* ---------------- LOADING STATE ---------------- */
  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full"
        />
        <p className="absolute mt-20 text-gray-400 text-sm">
          Verifying session...
        </p>
      </div>
    );
  }

  /* ---------------- NOT AUTHENTICATED ---------------- */
  if (!user) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          from: location,
          message: "Please login to continue"
        }}
      />
    );
  }

  /* ---------------- AUTHORIZED ---------------- */
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}