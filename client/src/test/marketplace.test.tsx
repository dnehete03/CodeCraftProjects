import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderWithProviders } from './utils';
import Projects from '../pages/Projects';
import Categories from '../pages/Categories';
import SearchPage from '../pages/SearchPage';

describe('Marketplace Views Unit Tests', () => {
  it('renders Projects catalog page', () => {
    renderWithProviders(<Projects />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Categories overview page', () => {
    renderWithProviders(<Categories />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Search page', () => {
    renderWithProviders(<SearchPage />);
    expect(document.body).toBeInTheDocument();
  });
});
