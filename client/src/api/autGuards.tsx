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

  // 1. Si no está logueado, al login
  if (!isLogin || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userRoles = user?.roles || [];
  const userPermissions = user?.permissions || [];

  // 2. Validación de ROLES (si se proporcionan)
  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = allowedRoles.some(role =>
      userRoles.includes(role.toUpperCase())
    );

    if (!hasRole) {
      // Redirigimos al HOME si no tiene el rol
      return <Navigate to="/home" replace />;
    }
  }

  // 3. Validación de PERMISOS (si se proporcionan)
  if (allowedPermissions && allowedPermissions.length > 0) {
    const hasPermission = allowedPermissions.some(permission =>
      userPermissions.includes(permission.toUpperCase())
    );

    if (!hasPermission) {
      // Redirigimos al HOME si no tiene el permiso
      return <Navigate to="/home" replace />;
    }
  }

  return <Outlet />;
}

export function PublicRoute() {
  const isLogin = useSelector(selectCurrentLogin);

  if (isLogin) {
    // Si ya está logueado y trata de ir al login, lo mandamos al HOME
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}