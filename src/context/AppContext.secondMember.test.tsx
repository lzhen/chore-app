import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readSecondMemberEvidence } from '../utils/secondMemberEvidence';
import type { TeamMember } from '../types';
import { AppProvider, useApp } from './AppContext';

const storage = vi.hoisted(() => ({
  fetchTeamMembers: vi.fn(),
  createTeamMember: vi.fn(),
}));

vi.mock('./AuthContext', () => ({
  useAuth: () => ({ user: { id: 'test-user' }, loading: false }),
}));

vi.mock('../utils/supabaseStorage', async importOriginal => {
  const actual = await importOriginal<typeof import('../utils/supabaseStorage')>();
  return {
    ...actual,
    fetchChores: vi.fn(async () => []),
    fetchTeamMembers: storage.fetchTeamMembers,
    fetchCategories: vi.fn(async () => []),
    fetchCompletions: vi.fn(async () => []),
    fetchAvailability: vi.fn(async () => []),
    createTeamMember: storage.createTeamMember,
  };
});

const firstMember: TeamMember = {
  id: 'member-1',
  name: 'Alex',
  color: '#111111',
  points: 0,
  badges: [],
};
const secondMember: TeamMember = {
  id: 'member-2',
  name: 'Sam',
  color: '#222222',
  points: 0,
  badges: [],
};

function Harness() {
  const { addMember, state } = useApp();
  const [error, setError] = useState('');
  return (
    <>
      <button
        type="button"
        onClick={() => addMember('Sam').catch(reason => {
          setError(reason instanceof Error ? reason.message : 'unknown');
        })}
      >
        Add member
      </button>
      <output aria-label="member count">{state.teamMembers.length}</output>
      <output aria-label="member error">{error}</output>
    </>
  );
}

beforeEach(() => {
  localStorage.clear();
  storage.fetchTeamMembers.mockReset();
  storage.createTeamMember.mockReset();
});

afterEach(cleanup);

async function renderLoaded(initialMembers: TeamMember[]) {
  storage.fetchTeamMembers.mockResolvedValue(initialMembers);
  const user = userEvent.setup();
  render(<AppProvider><Harness /></AppProvider>);
  await waitFor(() => expect(screen.getByLabelText('member count')).toHaveTextContent(
    String(initialMembers.length),
  ));
  return user;
}

it('does not record the first durable member', async () => {
  storage.createTeamMember.mockResolvedValue(secondMember);
  const user = await renderLoaded([]);
  await user.click(screen.getByRole('button', { name: 'Add member' }));

  await waitFor(() => expect(screen.getByLabelText('member count')).toHaveTextContent('1'));
  expect(readSecondMemberEvidence()).toEqual({ version: 1, secondMemberAdded: false });
});

it('records only after a distinct second member is durably returned and dispatched', async () => {
  storage.createTeamMember.mockResolvedValue(secondMember);
  const user = await renderLoaded([firstMember]);
  await user.click(screen.getByRole('button', { name: 'Add member' }));

  await waitFor(() => expect(screen.getByLabelText('member count')).toHaveTextContent('2'));
  expect(readSecondMemberEvidence()).toEqual({ version: 1, secondMemberAdded: true });
  expect(screen.getByLabelText('member error')).toBeEmptyDOMElement();
});

it('does not record a duplicate durable member id', async () => {
  storage.createTeamMember.mockResolvedValue(firstMember);
  const user = await renderLoaded([firstMember]);
  await user.click(screen.getByRole('button', { name: 'Add member' }));

  await waitFor(() => expect(storage.createTeamMember).toHaveBeenCalledTimes(1));
  expect(screen.getByLabelText('member count')).toHaveTextContent('1');
  expect(readSecondMemberEvidence()).toEqual({ version: 1, secondMemberAdded: false });
});

it('does not record evidence when durable creation rejects', async () => {
  storage.createTeamMember.mockRejectedValue(new Error('Could not save family member.'));
  const user = await renderLoaded([firstMember]);
  await user.click(screen.getByRole('button', { name: 'Add member' }));

  await waitFor(() => expect(screen.getByLabelText('member error')).toHaveTextContent(
    'Could not save family member.',
  ));
  expect(screen.getByLabelText('member count')).toHaveTextContent('1');
  expect(readSecondMemberEvidence()).toEqual({ version: 1, secondMemberAdded: false });
});
