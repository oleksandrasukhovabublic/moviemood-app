import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ProfileTabs from './ProfileTabs';

const counts = { favorites: 4, watchlist: 2, collections: 3 };

describe('ProfileTabs', () => {
  it('показує три вкладки з лічильниками', () => {
    render(<ProfileTabs activeTab="favorites" onChange={() => {}} counts={counts} language="ua" />);

    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: /Улюблені/ })).toHaveTextContent('4');
    expect(screen.getByRole('tab', { name: /Заплановані/ })).toHaveTextContent('2');
    expect(screen.getByRole('tab', { name: /Добірки/ })).toHaveTextContent('3');
  });

  it('позначає активну вкладку', () => {
    render(<ProfileTabs activeTab="watchlist" onChange={() => {}} counts={counts} language="ua" />);

    expect(screen.getByRole('tab', { name: /Заплановані/, selected: true })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Улюблені/, selected: false })).toBeInTheDocument();
  });

  it('клік по вкладці викликає onChange з її id', () => {
    const onChange = vi.fn();
    render(<ProfileTabs activeTab="favorites" onChange={onChange} counts={counts} language="en" />);

    fireEvent.click(screen.getByRole('tab', { name: /Collections/ }));

    expect(onChange).toHaveBeenCalledWith('collections');
  });
});
