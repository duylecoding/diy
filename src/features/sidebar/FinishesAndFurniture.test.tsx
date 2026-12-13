import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createFurnitureItem } from '../../domain/furnitureCatalog';
import { DEFAULT_FINISH, resolvePartHex } from '../../domain/palettes';
import { createLibraryDeskPlan } from '../../domain/presets/libraryDesk';
import { evaluateRoomFit } from '../../domain/validation';
import { FinishesTab } from './FinishesTab';
import { FurnitureTab } from './FurnitureTab';
import { RoomFitTab } from './RoomFitTab';

describe('FinishesTab custom color pickers', () => {
  it('updates custom hex color for paint and resolves it in palette', () => {
    const onChangeFinish = vi.fn();
    render(
      <FinishesTab finish={DEFAULT_FINISH} onChangeFinish={onChangeFinish} />,
    );

    const picker = screen.getByLabelText(
      /Custom color for Cabinet & Bookcase Paint/i,
    );
    fireEvent.change(picker, { target: { value: '#1a8cff' } });

    expect(onChangeFinish).toHaveBeenCalledWith({
      ...DEFAULT_FINISH,
      paintId: 'custom',
      paintHex: '#1a8cff',
    });

    const resolved = resolvePartHex(
      'paint',
      { ...DEFAULT_FINISH, paintId: 'custom', paintHex: '#1a8cff' },
      'solid',
    );
    expect(resolved).toBe('#1a8cff');
  });
});

describe('FurnitureTab', () => {
  it('adds, rotates, and removes furniture items', () => {
    const chair = createFurnitureItem('chair', 126.5, 180);
    const onAdd = vi.fn();
    const onUpdate = vi.fn();
    const onRemove = vi.fn();

    render(
      <FurnitureTab
        items={[chair]}
        onAddFurniture={onAdd}
        onUpdateFurniture={onUpdate}
        onRemoveFurniture={onRemove}
      />,
    );

    fireEvent.click(screen.getByText('Queen Bed'));
    expect(onAdd).toHaveBeenCalledWith('queen-bed');

    fireEvent.click(screen.getByTitle('Rotate 45°'));
    expect(onUpdate).toHaveBeenCalledWith(chair.id, {
      rotationDeg: (chair.rotationDeg + 45) % 360,
    });

    fireEvent.click(screen.getByTitle('Remove'));
    expect(onRemove).toHaveBeenCalledWith(chair.id);
  });
});

describe('RoomFitTab wall finishes', () => {
  it('switches a selected wall from drywall to wood slats', () => {
    const plan = createLibraryDeskPlan();
    const fit = evaluateRoomFit(plan);
    const onChangeRoom = vi.fn();

    render(
      <RoomFitTab room={plan.room} fit={fit} onChangeRoom={onChangeRoom} />,
    );

    fireEvent.click(screen.getByText('Left'));
    fireEvent.click(screen.getByText('Wood Slats'));

    expect(onChangeRoom).toHaveBeenCalledWith({
      ...plan.room,
      walls: {
        ...plan.room.walls,
        left: { style: 'wood-slats', colorHex: '#a97447' },
      },
    });
  });
});
