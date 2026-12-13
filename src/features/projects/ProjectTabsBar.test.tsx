import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createProjectFromTemplate } from '../../domain/projectStore';
import { NewProjectModal } from './NewProjectModal';
import { ProjectTabsBar } from './ProjectTabsBar';

describe('ProjectTabsBar', () => {
  it('switches projects, closes tabs, and triggers New Project modal', () => {
    const p1 = createProjectFromTemplate('library-desk');
    const p2 = createProjectFromTemplate('garage-workbench', 'My Garage');
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const onOpenNew = vi.fn();

    render(
      <ProjectTabsBar
        projects={[p1, p2]}
        activeProjectId={p1.id}
        onSelectProject={onSelect}
        onCloseProject={onClose}
        onOpenNewModal={onOpenNew}
      />,
    );

    fireEvent.click(screen.getByText('My Garage'));
    expect(onSelect).toHaveBeenCalledWith(p2.id);

    fireEvent.click(screen.getByLabelText('Close My Garage'));
    expect(onClose).toHaveBeenCalledWith(p2.id);

    fireEvent.click(screen.getByRole('button', { name: /New Project/i }));
    expect(onOpenNew).toHaveBeenCalledTimes(1);
  });
});

describe('NewProjectModal', () => {
  it('creates a new project from a starter template with custom title', () => {
    const onCreate = vi.fn();
    render(
      <NewProjectModal
        onCreateTemplate={onCreate}
        onImportProject={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByText('Starter Blueprints'));
    fireEvent.change(
      screen.getByPlaceholderText(/Master Bedroom Bookshelf/i),
      { target: { value: 'Entryway Lockers' } },
    );
    fireEvent.click(screen.getByText('Mudroom Locker Bench'));

    expect(onCreate).toHaveBeenCalledWith('mudroom-bench', 'Entryway Lockers');
  });
});
