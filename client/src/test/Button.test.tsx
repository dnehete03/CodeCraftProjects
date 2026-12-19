import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Button } from '../components/ui/Button';

describe('Button Component', () => {
  it('renders button with children text', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByText('Click Me')).toBeDefined();
  });

  it('handles loading state', () => {
    render(<Button isLoading>Submit</Button>);
    expect(screen.getByText('Submit')).toBeDefined();
  });
});
