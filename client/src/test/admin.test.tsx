import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderWithProviders } from './utils';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminProjects from '../pages/admin/AdminProjects';
import AdminStudents from '../pages/admin/AdminStudents';
import AdminOrders from '../pages/admin/AdminOrders';
import AdminAnalytics from '../pages/admin/AdminAnalytics';

describe('Admin Panel Views Unit Tests', () => {
  it('renders Admin Dashboard', () => {
    renderWithProviders(<AdminDashboard />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Admin Projects Management', () => {
    renderWithProviders(<AdminProjects />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Admin Students Management', () => {
    renderWithProviders(<AdminStudents />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Admin Orders Management', () => {
    renderWithProviders(<AdminOrders />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Admin Analytics Overview', () => {
    renderWithProviders(<AdminAnalytics />);
    expect(document.body).toBeInTheDocument();
  });
});
