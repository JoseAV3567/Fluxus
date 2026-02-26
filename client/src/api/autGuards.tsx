import { useEffect, useRef } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { selectCurrentLogin, logOut } from "@/app/states/auth";

// // Tiempo de inactividad permitido (1 minuto = 60,000 milisegundos)
// const INACTIVITY_TIME_LIMIT = 60 * 1000; 

// // Guardia 1: Protege las rutas privadas y controla la inactividad
export function ProtectedRoute() {
    const isLogin = useSelector(selectCurrentLogin);
    // const dispatch = useDispatch();

  //   // Usamos useRef para guardar la referencia del temporizador y poder borrarlo
  //   const timerRef = useRef<NodeJS.Timeout | null>(null);

  //   useEffect(() => {
  //     // Si no está logueado, no iniciamos el detector de inactividad
  //     if (!isLogin) return;

  //     // Función que reinicia el reloj a 1 minuto
  //     const resetTimer = () => {
  //       if (timerRef.current) clearTimeout(timerRef.current);

  //       timerRef.current = setTimeout(() => {
  //         // ¡Se acabó el tiempo sin actividad! Cerramos sesión.
  //         dispatch(logOut());
  //       }, INACTIVITY_TIME_LIMIT);
  //     };

  //     // Iniciamos el contador por primera vez
  //     resetTimer();

  //     // Lista de eventos que consideramos como "actividad del usuario"
  //     const activityEvents = [
  //       "mousemove",
  //       "mousedown",
  //       "keydown",
  //       "scroll",
  //       "touchstart"
  //     ];

  //     // Cada vez que ocurra un evento, reiniciamos el reloj
  //     const handleUserActivity = () => {
  //       resetTimer();
  //     };

  //     // Agregamos los escuchadores a la ventana
  //     activityEvents.forEach((event) => {
  //       window.addEventListener(event, handleUserActivity);
  //     });

  //     // Limpieza: quitamos los escuchadores y el timer si el componente se desmonta (ej. al hacer logout manual)
  //     return () => {
  //       if (timerRef.current) clearTimeout(timerRef.current);
  //       activityEvents.forEach((event) => {
  //         window.removeEventListener(event, handleUserActivity);
  //       });
  //     };
  //   }, [isLogin, dispatch]);

  // Si no ha iniciado sesión, lo mandamos al login
  if (!isLogin) {
    return <Navigate to="/login" replace />;
  }

  // Si está logueado, renderizamos la ruta hija
  return <Outlet />;
}

// Guardia 2: Protege el Login
export function PublicRoute() {
  const isLogin = useSelector(selectCurrentLogin);

  if (isLogin) {
    return <Navigate to="/site-monitor" replace />;
  }

  return <Outlet />;
}