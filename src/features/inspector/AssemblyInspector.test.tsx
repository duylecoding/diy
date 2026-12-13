import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createLibraryDeskPlan } from '../../domain/presets/libraryDesk';
import { AssemblyInspector } from './AssemblyInspector';

describe('AssemblyInspector', () => {
  it('renders selected assembly cut checklist and checks off pieces', () => {
    const plan = createLibraryDeskPlan();

    render(
      <AssemblyInspector
        plan={plan}
        activePhase={5}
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
      />,
    );

    expect(screen.getByText('Face Frames & 1×12 Header')).toBeInTheDocument();
    expect(
      screen.getByText('Bottom 1×2 Header Trim (126.5")'),
    ).toBeInTheDocument();
    expect(screen.getByText(/Pieces & Cut Checklist \(0\//i)).toBeInTheDocument();

    const firstCheckbox = screen.getAllByRole('checkbox')[0];
    fireEvent.click(firstCheckbox);
    expect(screen.getByText(/Pieces & Cut Checklist \(1\//i)).toBeInTheDocument();

    // Displays concise read-only fastener summary and safety note
    expect(
      screen.getByText(/MUST use 1¼" T15 here/i),
    ).toBeInTheDocument();
  });
});
