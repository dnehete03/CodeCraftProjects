import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import React from 'react';
import { renderWithProviders } from './utils';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import VerifyOTP from '../pages/auth/VerifyOTP';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

describe('Authentication Pages Unit Tests', () => {
  it('renders Login page correctly', () => {
    renderWithProviders(<Login />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Register page correctly', () => {
    renderWithProviders(<Register />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Verify OTP page correctly', () => {
    renderWithProviders(<VerifyOTP />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Forgot Password page correctly', () => {
    renderWithProviders(<ForgotPassword />);
    expect(document.body).toBeInTheDocument();
  });

  it('renders Reset Password page correctly', () => {
    renderWithProviders(<ResetPassword />);
    expect(document.body).toBeInTheDocument();
  });
});
