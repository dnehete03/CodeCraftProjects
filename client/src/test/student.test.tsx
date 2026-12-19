import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderWithProviders } from './utils';
import Dashboard from '../pages/student/Dashboard';
import StudentCart from '../pages/student/StudentCart';
import StudentWishlist from '../pages/student/StudentWishlist';
import StudentDownloads from '../pages/student/StudentDownloads';
import StudentOrders from '../pages/student/StudentOrders';
import Profile from '../pages/student/Profile';
import Settings from '../pages/student/Settings';

describe('Student Dashboard & Account Pages', () => {
  it('renders Student Dashboard', () => {
    renderWithProviders(<Dashboard />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Student Cart page', () => {
    renderWithProviders(<StudentCart />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Student Wishlist page', () => {
    renderWithProviders(<StudentWishlist />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Student Downloads page', () => {
    renderWithProviders(<StudentDownloads />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Student Orders page', () => {
    renderWithProviders(<StudentOrders />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Student Profile page', () => {
    renderWithProviders(<Profile />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Student Settings page', () => {
    renderWithProviders(<Settings />);
    expect(document.body).toBeInTheDocument();
  });
});
