import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { useLanguage } from '../../../hooks/useLanguage';
import LoginForm from '../LoginForm/LoginForm';
import modalStyles from '../Modal/Modal.module.css';
import RegisterForm from '../RegisterForm/RegisterForm';
import styles from './AuthModal.module.css';

// Вікно входу / реєстрації. Саму логіку роблять LoginForm і RegisterForm.
// redirectTo — сторінка, на яку треба перейти після входу (її передає закритий маршрут).
export default function AuthModal({ onClose, redirectTo }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState('login');
  const [succeeded, setSucceeded] = useState(false);

  // Закриваємо вікно й переходимо на потрібну сторінку лише ПІСЛЯ того, як користувач
  // справді став авторизованим у стані застосунку, інакше закритий маршрут ще б його не пустив.
  useEffect(() => {
    if (!succeeded || !isAuthenticated) return;
    onClose();
    if (redirectTo) navigate(redirectTo, { replace: true });
  }, [succeeded, isAuthenticated, onClose, redirectTo, navigate]);

  return (
    <div
      className={modalStyles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={modalStyles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <button className={modalStyles.close} onClick={onClose} aria-label={t('common.close')}>
          ×
        </button>

        <div className={styles.brand}>
          <span>M</span>
          <strong>MovieMood</strong>
        </div>

        <small className="eyebrow">{t('auth.eyebrow')}</small>

        <h2 id="auth-title">{tab === 'login' ? t('auth.welcomeBack') : t('auth.createAccount')}</h2>

        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            className={tab === 'login' ? styles.active : ''}
            onClick={() => setTab('login')}
          >
            {t('auth.tabLogin')}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            className={tab === 'register' ? styles.active : ''}
            onClick={() => setTab('register')}
          >
            {t('auth.tabRegister')}
          </button>
        </div>

        {tab === 'login' ? (
          <LoginForm onSuccess={() => setSucceeded(true)} />
        ) : (
          <RegisterForm onSuccess={() => setSucceeded(true)} />
        )}
      </div>
    </div>
  );
}
