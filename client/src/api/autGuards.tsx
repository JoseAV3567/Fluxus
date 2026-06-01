import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectCurrentLogin, selectCurrentUser } from "@/app/states/auth";

interface ProtectedRouteProps {
  allowedRoles?: string[];
  allowedPermissions?: string[];
}

export function ProtectedRoute({ allowedRoles, allowedPermissions }: ProtectedRouteProps) {
  const isLogin = useSelector(selectCurrentLogin);
  const user = useSelector(selectCurrentUser);
  const location = useLocation();

  if (!isLogin || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userRoles = user?.roles || [];
  const userPermissions = user?.permissions || [];

  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = allowedRoles.some(role =>
      userRoles.includes(role.toUpperCase())
    );

    if (!hasRole) {

      return <Navigate to="/home" replace />;
    }
  }
  if (allowedPermissions && allowedPermissions.length > 0) {
    const hasPermission = allowedPermissions.some(permission =>
      userPermissions.includes(permission.toUpperCase())
    );

    if (!hasPermission) {
  
      return <Navigate to="/home" replace />;
    }
  }

  return <Outlet />;
}

export function PublicRoute() {
  const isLogin = useSelector(selectCurrentLogin);

  if (isLogin) {

    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}