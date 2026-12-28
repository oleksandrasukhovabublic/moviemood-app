import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { useAppModals } from '../hooks/useAppModals';
import { makeAuthenticated } from '../test/utils';
import { AuthContext, ToastContext } from './contexts';
import { LanguageProvider } from './LanguageContext';
import { ModalProvider } from './ModalContext';

function Probe() {
  const { openAuth, openAuthFor, closeAuth, openEditProfile, closeEditProfile } = useAppModals();
  return (
    <div>
      <button onClick={openAuth}>open-auth</button>
      <button onClick={() => openAuthFor('/profile')}>open-auth-for</button>
      <button onClick={closeAuth}>close-auth</button>
      <button onClick={openEditProfile}>open-edit</button>
      <button onClick={closeEditProfile}>close-edit</button>
    </div>
  );
}

const renderProvider = () =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <ToastContext.Provider value={{ showToast: vi.fn() }}>
          <AuthContext.Provider value={makeAuthenticated()}>
            <ModalProvider>
              <Probe />
            </ModalProvider>
          </AuthContext.Provider>
        </ToastContext.Provider>
      </LanguageProvider>
    </MemoryRouter>
  );

describe('ModalProvider', () => {
  it('за замовчуванням вікон немає', () => {
    renderProvider();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('openAuth відкриває вікно входу, closeAuth закриває', () => {
    renderProvider();

    fireEvent.click(screen.getByText('open-auth'));
    expect(screen.getByRole('dialog', { name: 'Раді бачити знову' })).toBeInTheDocument();

    fireEvent.click(screen.getByText('close-auth'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('openAuthFor теж відкриває вікно входу', () => {
    renderProvider();

    fireEvent.click(screen.getByText('open-auth-for'));

    expect(screen.getByRole('dialog', { name: 'Раді бачити знову' })).toBeInTheDocument();
  });

  it('openEditProfile відкриває вікно редагування профілю, closeEditProfile закриває', () => {
    renderProvider();

    fireEvent.click(screen.getByText('open-edit'));
    expect(screen.getByRole('dialog', { name: 'Редагувати профіль' })).toBeInTheDocument();

    fireEvent.click(screen.getByText('close-edit'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
