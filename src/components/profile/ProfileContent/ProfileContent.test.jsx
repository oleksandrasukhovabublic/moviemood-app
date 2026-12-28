import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProfileContent from './ProfileContent';

describe('ProfileContent', () => {
  it('обгортає вміст у секцію', () => {
    render(
      <ProfileContent>
        <p>Вміст вкладки</p>
      </ProfileContent>
    );

    expect(screen.getByText('Вміст вкладки').parentElement.tagName).toBe('SECTION');
  });
});
