import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createLibraryDeskPlan } from '../../domain/presets/libraryDesk';
import { validateFasteners } from '../../domain/validation';
import { AssemblyInspector } from './AssemblyInspector';

describe('AssemblyInspector', () => {
  it('renders selected assembly pieces and invokes fastener updates', () => {
    const plan = createLibraryDeskPlan();
    const onUpdateFastener = vi.fn();

    render(
      <AssemblyInspector
        plan={plan}
        warnings={validateFasteners(plan.fasteners)}
        selectedAssemblyId="trim-header"
        explodeGlobal={0}
        explodeSelected={false}
        isolateSelected={false}
        showFasteners={true}
        onChangeExplodeGlobal={vi.fn()}
        onToggleExplodeSelected={vi.fn()}
        onToggleIsolateSelected={vi.fn()}
        onToggleFasteners={vi.fn()}
        onClearSelection={vi.fn()}
        onUpdateFastener={onUpdateFastener}
      />,
    );

    expect(screen.getByText('Face Frames & 1×12 Header')).toBeInTheDocument();
    expect(
      screen.getByText('Bottom 1×2 Header Trim (126.5")'),
    ).toBeInTheDocument();

    const select = screen.getByLabelText(
      /Screw type for Bottom Header 1×2 Trim Screws/i,
    );
    fireEvent.change(select, { target: { value: 'grk-trim-2' } });

    expect(onUpdateFastener).toHaveBeenCalledWith('fast-header-bottom-trim', {
      screwTypeId: 'grk-trim-2',
      lengthIn: 2.0,
    });
  });

  it('displays poke-through warning when screw exceeds max safe depth', () => {
    const plan = createLibraryDeskPlan();
    plan.fasteners = plan.fasteners.map((f) =>
      f.id === 'fast-header-bottom-trim' ? { ...f, lengthIn: 2.0 } : f,
    );

    render(
      <AssemblyInspector
        plan={plan}
        warnings={validateFasteners(plan.fasteners)}
        selectedAssemblyId="trim-header"
        explodeGlobal={0}
        explodeSelected={false}
        isolateSelected={false}
        showFasteners={true}
        onChangeExplodeGlobal={vi.fn()}
        onToggleExplodeSelected={vi.fn()}
        onToggleIsolateSelected={vi.fn()}
        onToggleFasteners={vi.fn()}
        onClearSelection={vi.fn()}
        onUpdateFastener={vi.fn()}
      />,
    );

    expect(screen.getByText(/poke-through risk/i)).toBeInTheDocument();
  });
});
