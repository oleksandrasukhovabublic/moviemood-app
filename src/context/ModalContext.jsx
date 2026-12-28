import { useCallback, useMemo, useState } from 'react';
import AuthModal from '../components/modals/AuthModal/AuthModal';
import EditProfileModal from '../components/modals/EditProfileModal/EditProfileModal';
import { useModal } from '../hooks/useModal';
import { ModalContext } from './contexts';

// Глобальні вікна: вхід / реєстрація та редагування профілю.
// Їх можна відкрити звідки завгодно (кнопка в шапці, «лайк» гостя, закритий маршрут).
export function ModalProvider({ children }) {
  const { isOpen: authOpen, open: showAuth, close: hideAuth } = useModal();
  const editProfile = useModal();

  // Куди повернути користувача після входу (наприклад, '/profile'). null — нікуди, просто закрити.
  const [redirectPath, setRedirectPath] = useState(null);

  const openAuth = useCallback(() => {
    setRedirectPath(null);
    showAuth();
  }, [showAuth]);

  // Те саме вікно, але після успішного входу користувача перекине на сторінку path
  const openAuthFor = useCallback(
    (path) => {
      setRedirectPath(path);
      showAuth();
    },
    [showAuth]
  );

  const closeAuth = useCallback(() => {
    hideAuth();
    setRedirectPath(null);
  }, [hideAuth]);

  const value = useMemo(
    () => ({
      openAuth,
      openAuthFor,
      closeAuth,
      openEditProfile: editProfile.open,
      closeEditProfile: editProfile.close,
    }),
    [openAuth, openAuthFor, closeAuth, editProfile.open, editProfile.close]
  );

  return (
    <ModalContext.Provider value={value}>
      {children}
      {authOpen && <AuthModal onClose={closeAuth} redirectTo={redirectPath} />}
      {editProfile.isOpen && <EditProfileModal onClose={editProfile.close} />}
    </ModalContext.Provider>
  );
}
