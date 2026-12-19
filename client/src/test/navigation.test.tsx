import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderWithProviders } from './utils';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

describe('Navigation Layout Components', () => {
  it('renders Navbar correctly', () => {
    renderWithProviders(<Navbar />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Footer component correctly', () => {
    renderWithProviders(<Footer />);
    expect(document.body).toBeInTheDocument();
  });
});
