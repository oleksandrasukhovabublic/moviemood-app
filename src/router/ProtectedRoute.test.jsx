import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { makeAuth, makeAuthenticated, renderWithContexts } from '../test/utils';
import ProtectedRoute from './ProtectedRoute';

const renderRoutes = (options) =>
  renderWithContexts(
    <Routes>
      <Route path="/" element={<div>Головна сторінка</div>} />
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<div>Закритий профіль</div>} />
      </Route>
    </Routes>,
    { route: '/profile', ...options }
  );

describe('ProtectedRoute', () => {
  it('авторизованому користувачу показує закриту сторінку', () => {
    const { modals } = renderRoutes({ auth: makeAuthenticated() });

    expect(screen.getByText('Закритий профіль')).toBeInTheDocument();
    expect(modals.openAuthFor).not.toHaveBeenCalled();
  });

  it('гостя перекидає на головну', () => {
    renderRoutes({ auth: makeAuth() });

    expect(screen.getByText('Головна сторінка')).toBeInTheDocument();
    expect(screen.queryByText('Закритий профіль')).not.toBeInTheDocument();
  });

  it('гостю відкриває вікно входу з поверненням на /profile та показує підказку', () => {
    const { modals, toast } = renderRoutes({ auth: makeAuth() });

    expect(modals.openAuthFor).toHaveBeenCalledTimes(1);
    expect(modals.openAuthFor).toHaveBeenCalledWith('/profile');
    expect(toast.showToast).toHaveBeenCalledWith('Увійди, щоб користуватися цією функцією');
  });
});
