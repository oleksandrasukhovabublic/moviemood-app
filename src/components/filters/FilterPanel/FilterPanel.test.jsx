import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_FILTERS } from '../../../hooks/useMovieFilters';
import FilterPanel from './FilterPanel';

const setup = (language = 'ua') => {
  const onChange = vi.fn();
  render(
    <FilterPanel filters={DEFAULT_FILTERS} onChange={onChange} foundCount={7} language={language} />
  );
  return onChange;
};

describe('FilterPanel', () => {
  it('показує всі фільтри та кількість знайдених фільмів', () => {
    setup();

    expect(screen.getByLabelText('ЖАНР')).toBeInTheDocument();
    expect(screen.getByLabelText('СОРТУВАТИ')).toBeInTheDocument();
    expect(screen.getByLabelText(/РІК ВИПУСКУ/)).toBeInTheDocument();
    expect(screen.getByLabelText(/РЕЙТИНГ/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Усі настрої' })).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText(/Знайдено/)).toBeInTheDocument();
  });

  it('передає зміни кожного фільтра в onChange з ключем', () => {
    const onChange = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Релакс' }));
    expect(onChange).toHaveBeenLastCalledWith('mood', 'cozy');

    fireEvent.change(screen.getByLabelText('ЖАНР'), { target: { value: 'Drama' } });
    expect(onChange).toHaveBeenLastCalledWith('genre', 'Drama');

    fireEvent.change(screen.getByLabelText('СОРТУВАТИ'), { target: { value: 'rating' } });
    expect(onChange).toHaveBeenLastCalledWith('sort', 'rating');

    fireEvent.change(screen.getByLabelText(/РІК ВИПУСКУ/), { target: { value: '2005' } });
    expect(onChange).toHaveBeenLastCalledWith('year', 2005);

    fireEvent.change(screen.getByLabelText(/РЕЙТИНГ/), { target: { value: '8' } });
    expect(onChange).toHaveBeenLastCalledWith('rating', 8);
  });

  it('підтримує англійську мову', () => {
    setup('en');

    expect(screen.getByLabelText('GENRE')).toBeInTheDocument();
    expect(screen.getByText(/Found/)).toBeInTheDocument();
  });
});
