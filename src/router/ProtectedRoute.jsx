import { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppModals } from '../hooks/useAppModals';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { useToast } from '../hooks/useToast';
import { ROUTES } from './routes';

// «Охоронець» закритих сторінок (наприклад, /profile).
//  • авторизований користувач бачить сторінку (<Outlet /> = вкладений маршрут);
//  • гостя перекидає на головну, відкривається вікно входу, а після входу його повертає
//    на ту сторінку, яку він хотів відкрити.
// Поки перевіряється збережена сесія, App показує завантаження, тому до цього компонента
// «гість» потрапляє лише тоді, коли користувач точно не авторизований.
export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const { openAuthFor } = useAppModals();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const location = useLocation();
  const handled = useRef(false); // у StrictMode ефект запускається двічі — не показуємо вікно двічі

  useEffect(() => {
    if (isAuthenticated || handled.current) return;
    handled.current = true;
    showToast(t('auth.needLogin'));
    openAuthFor(location.pathname);
  }, [isAuthenticated, openAuthFor, showToast, t, location.pathname]);

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.home} replace />;
  }

  return <Outlet />;
}
