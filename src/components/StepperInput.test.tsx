import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TopBar } from '../features/topbar/TopBar';
import { StepperInput } from './StepperInput';

describe('StepperInput', () => {
  it('increments, decrements, and clamps within min/max bounds', () => {
    const onChange = vi.fn();
    render(
      <StepperInput
        label="Room Width"
        value={100}
        min={98}
        max={102}
        step={2}
        suffix='"'
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByLabelText('Increase Room Width'));
    expect(onChange).toHaveBeenCalledWith(102);

    fireEvent.click(screen.getByLabelText('Decrease Room Width'));
    expect(onChange).toHaveBeenCalledWith(98);

    fireEvent.change(screen.getByLabelText('Room Width'), {
      target: { value: '500' },
    });
    expect(onChange).toHaveBeenCalledWith(102);
  });
});

describe('TopBar measurements toggle', () => {
  it('renders clear Measurements ON/OFF button and invokes toggle', () => {
    const onToggleDimensions = vi.fn();
    render(
      <TopBar
        title="Built-In Library Desk"
        subtitle="126.5 W"
        viewMode="solid"
        showDimensions={true}
        issueCount={0}
        onChangeViewMode={vi.fn()}
        onToggleDimensions={onToggleDimensions}
        onOpenImport={vi.fn()}
        onExportPlan={vi.fn()}
      />,
    );

    const btn = screen.getByRole('button', { name: /Measurements: ON/i });
    fireEvent.click(btn);
    expect(onToggleDimensions).toHaveBeenCalledTimes(1);
  });
});
