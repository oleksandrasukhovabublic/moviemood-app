import { fireEvent, screen } from '@testing-library/react';
import { Link, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { renderWithContexts } from '../../../test/utils';
import AppLayout from './AppLayout';

const setup = () =>
  renderWithContexts(
    <Routes>
      <Route element={<AppLayout theme="dark" onToggleTheme={vi.fn()} onLogout={vi.fn()} />}>
        <Route index element={<Link to="/other">Перейти далі</Link>} />
        <Route path="other" element={<p>Інша сторінка</p>} />
      </Route>
    </Routes>
  );

describe('AppLayout', () => {
  it('містить шапку, вміст сторінки і підвал', () => {
    setup();

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Перейти далі' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('прокручує сторінку вгору при завантаженні і після кожного переходу', () => {
    setup();
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    fireEvent.click(screen.getByRole('link', { name: 'Перейти далі' }));

    expect(screen.getByText('Інша сторінка')).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });
});
