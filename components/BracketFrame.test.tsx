import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BracketFrame } from './BracketFrame';

describe('BracketFrame', () => {
  it('renders a decorative, non-interactive corner overlay with 4 corners', () => {
    render(<BracketFrame />);
    const frame = screen.getByTestId('bracket-frame');
    expect(frame).toHaveAttribute('aria-hidden', 'true');
    expect(frame.querySelectorAll('span')).toHaveLength(4);
  });
});
