import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createLibraryDeskPlan } from '../../domain/presets/libraryDesk';
import { ShoppingToolsTab } from './ShoppingToolsTab';

describe('ShoppingToolsTab', () => {
  it('filters shopping items and tools by phase and toggles checkboxes', () => {
    const plan = createLibraryDeskPlan();
    const onToggleShopping = vi.fn();
    const onToggleTool = vi.fn();

    render(
      <ShoppingToolsTab
        phases={plan.phases}
        shoppingList={plan.shoppingList}
        toolsRequired={plan.toolsRequired}
        onToggleShoppingItem={onToggleShopping}
        onToggleToolItem={onToggleTool}
      />,
    );

    // Filter to Phase 3 -> should show Household Iron (Phase 3 only) and Birch Plywood
    fireEvent.click(screen.getByRole('button', { name: 'P3' }));
    expect(
      screen.getByText(/Household Iron \+ Utility Knife/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/3\/4" × 4' × 8' Birch Sanded Plywood/i),
    ).toBeInTheDocument();

    // Should hide Phase 5 paint
    expect(
      screen.queryByText(/SW Extreme Bond Primer/i),
    ).not.toBeInTheDocument();

    // Toggle a shopping item
    fireEvent.click(screen.getByText(/Titebond II Wood Glue/i));
    expect(onToggleShopping).toHaveBeenCalledWith('shop-glue');
  });
});
