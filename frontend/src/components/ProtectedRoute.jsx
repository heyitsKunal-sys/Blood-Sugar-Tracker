import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { LoaderCircle } from "lucide-react";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <LoaderCircle className="animate-spin text-violet-600" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;