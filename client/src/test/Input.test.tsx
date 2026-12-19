import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Input } from '../components/ui/Input';

describe('Input Component', () => {
  it('renders label and input element correctly', () => {
    render(<Input label="Email Address" placeholder="Enter email" />);
    expect(screen.getByLabelText('Email Address')).toBeDefined();
  });

  it('displays error message when error prop is set', () => {
    render(<Input label="Password" error="Password is required" />);
    expect(screen.getByText('Password is required')).toBeDefined();
  });
});
