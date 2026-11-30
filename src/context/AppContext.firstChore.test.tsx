import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readFirstChoreEvidence } from '../utils/firstChoreEvidence';
import { AppProvider, useApp } from './AppContext';

const storage = vi.hoisted(() => ({
  createChore: vi.fn(),
}));

vi.mock('./AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' }, loading: false }),
}));

vi.mock('../utils/supabaseStorage', async importOriginal => {
  const actual = await importOriginal<typeof import('../utils/supabaseStorage')>();
  return {
    ...actual,
    fetchChores: vi.fn(async () => []),
    fetchTeamMembers: vi.fn(async () => []),
    fetchCategories: vi.fn(async () => []),
    fetchCompletions: vi.fn(async () => []),
    fetchAvailability: vi.fn(async () => []),
    createChore: storage.createChore,
  };
});

const draft = {
  title: 'Wash dishes',
  date: '2026-11-29',
  assigneeId: null,
  recurrence: 'none' as const,
  priority: 'medium' as const,
};

const durableChore = {
  id: 'durable-chore',
  ...draft,
};

function Harness() {
  const { addChore, state } = useApp();
  const [error, setError] = useState('');
  return (
    <>
      <button
        type="button"
        onClick={() => addChore(draft, durableChore.id).catch(reason => {
          setError(reason instanceof Error ? reason.message : 'unknown');
        })}
      >
        Create chore
      </button>
      <output aria-label="chore count">{state.chores.length}</output>
      <output aria-label="create error">{error}</output>
    </>
  );
}

beforeEach(() => {
  localStorage.clear();
  storage.createChore.mockReset();
});

afterEach(cleanup);

async function create() {
  const user = userEvent.setup();
  render(<AppProvider><Harness /></AppProvider>);
  await user.click(screen.getByRole('button', { name: 'Create chore' }));
}

it('records first-chore evidence only after a matching durable create is applied', async () => {
  storage.createChore.mockResolvedValue({ chore: durableChore, matchesDraft: true });
  await create();

  await waitFor(() => expect(screen.getByLabelText('chore count')).toHaveTextContent('1'));
  expect(readFirstChoreEvidence()).toEqual({ version: 1, firstChoreCreated: true });
  expect(screen.getByLabelText('create error')).toBeEmptyDOMElement();
});

it('does not record a recovered chore whose durable fields conflict with the draft', async () => {
  storage.createChore.mockResolvedValue({
    chore: { ...durableChore, title: 'Existing different chore' },
    matchesDraft: false,
  });
  await create();

  await waitFor(() => expect(screen.getByLabelText('create error')).toHaveTextContent(
    'An earlier save already added this chore with different details.',
  ));
  expect(screen.getByLabelText('chore count')).toHaveTextContent('1');
  expect(readFirstChoreEvidence()).toEqual({ version: 1, firstChoreCreated: false });
});

it('does not record evidence when the durable create fails', async () => {
  storage.createChore.mockRejectedValue(new Error('Could not save chore. Please try again.'));
  await create();

  await waitFor(() => expect(screen.getByLabelText('create error')).toHaveTextContent(
    'Could not save chore. Please try again.',
  ));
  expect(screen.getByLabelText('chore count')).toHaveTextContent('0');
  expect(readFirstChoreEvidence()).toEqual({ version: 1, firstChoreCreated: false });
});
