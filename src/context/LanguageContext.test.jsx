import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useLanguage } from '../hooks/useLanguage';
import { LanguageProvider } from './LanguageContext';

function Probe() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div>
      <span data-testid="language">{language}</span>
      <span data-testid="text">{t('common.close')}</span>
      <button onClick={() => setLanguage('en')}>to-en</button>
    </div>
  );
}

const renderProbe = () =>
  render(
    <LanguageProvider>
      <Probe />
    </LanguageProvider>
  );

describe('LanguageProvider', () => {
  it('за замовчуванням мова українська', () => {
    renderProbe();

    expect(screen.getByTestId('language')).toHaveTextContent('ua');
    expect(screen.getByTestId('text')).toHaveTextContent('Закрити');
    expect(document.documentElement.lang).toBe('uk');
  });

  it('перемикає мову, зберігає вибір і змінює атрибут lang', () => {
    renderProbe();

    act(() => screen.getByText('to-en').click());

    expect(screen.getByTestId('language')).toHaveTextContent('en');
    expect(screen.getByTestId('text')).toHaveTextContent('Close');
    expect(document.documentElement.lang).toBe('en');
    expect(window.localStorage.getItem('moviemood-language')).toBe('"en"');
  });

  it('читає збережену мову', () => {
    window.localStorage.setItem('moviemood-language', JSON.stringify('en'));

    renderProbe();

    expect(screen.getByTestId('language')).toHaveTextContent('en');
  });

  it('якщо збережена мова невідома, використовує українську', () => {
    window.localStorage.setItem('moviemood-language', JSON.stringify('de'));

    renderProbe();

    expect(screen.getByTestId('language')).toHaveTextContent('ua');
  });
});
