import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CrystalDivider } from './CrystalDivider';

describe('CrystalDivider', () => {
  it('renders a decorative divider image', () => {
    render(<CrystalDivider />);
    const divider = screen.getByTestId('crystal-divider');
    expect(divider).toBeInTheDocument();
    expect(divider.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('crystal-divider')
    );
  });
});
