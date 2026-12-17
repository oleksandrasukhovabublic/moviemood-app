import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { collections, movies } from '../../../test/fixtures';
import CollectionCard from './CollectionCard';

describe('CollectionCard', () => {
  it('показує назву, кількість фільмів і обкладинки', () => {
    const { container } = render(
      <CollectionCard
        collection={collections[0]}
        movies={movies}
        language="ua"
        onSelect={() => {}}
      />
    );

    expect(screen.getByRole('heading', { name: 'Вечір хорорів' })).toBeInTheDocument();
    expect(screen.getByText('2 фільмів')).toBeInTheDocument();
    expect(screen.getByText('ДОБІРКА')).toBeInTheDocument();
    expect(container.querySelectorAll('img')).toHaveLength(2);
  });

  it('пропускає фільми, яких немає в каталозі', () => {
    const { container } = render(
      <CollectionCard
        collection={{ id: 'x', title: 'Тест', ids: [1, 999] }}
        movies={movies}
        language="ua"
        onSelect={() => {}}
      />
    );

    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(screen.getByText('2 фільмів')).toBeInTheDocument();
  });

  it('клік по картці викликає onSelect', () => {
    const onSelect = vi.fn();
    render(
      <CollectionCard
        collection={collections[1]}
        movies={movies}
        language="en"
        onSelect={onSelect}
      />
    );

    fireEvent.click(screen.getByRole('heading', { name: 'Затишна осінь' }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.getByText('0 movies')).toBeInTheDocument();
  });

  it('підтримує назву у вигляді об’єкта { ua, en }', () => {
    render(
      <CollectionCard
        collection={{ id: 'y', title: { ua: 'Укр', en: 'Eng' }, ids: [] }}
        movies={movies}
        language="en"
        onSelect={() => {}}
      />
    );
    expect(screen.getByRole('heading', { name: 'Eng' })).toBeInTheDocument();
  });
});
