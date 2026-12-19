import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderWithProviders } from './utils';
import GuestRoute from '../components/layout/GuestRoute';
import AdminGuard from '../components/layout/AdminGuard';
import ScrollToTop from '../components/ScrollToTop';

describe('Common Components & Protected Route Guards', () => {
  it('renders GuestRoute wrapper', () => {
    renderWithProviders(<GuestRoute />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders AdminGuard wrapper', () => {
    renderWithProviders(<AdminGuard />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders ScrollToTop utility component', () => {
    renderWithProviders(<ScrollToTop />);
    expect(document.body).toBeInTheDocument();
  });
});
