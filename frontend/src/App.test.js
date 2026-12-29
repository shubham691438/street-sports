import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { askedStore, postStore } from './lib/community';
import { savedStore } from './lib/saved';

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
const signedIn = () => localStorage.setItem('ss.user', JSON.stringify({ name: 'Asha' }));

beforeEach(() => {
  act(() => [savedStore, postStore, askedStore].forEach((store) => store.set([])));
  localStorage.clear();
  // newer browsers return a promise from scrollTo
  window.scrollTo = jest.fn(() => Promise.resolve());
});

test('filters tournaments by sport and by fee', async () => {
  open('/tournaments?sport=Chess');
  expect(await screen.findByText('Open Board Rapid')).toBeInTheDocument();
  expect(screen.queryByText('HSR Smash Cup')).not.toBeInTheDocument();
  click(/^All/);
  fireEvent.change(screen.getByLabelText('Entry fee'), { target: { value: 'free' } });
  expect(screen.getByText('1 tournament')).toBeInTheDocument();
});

test('saves a tournament', async () => {
  open('/tournaments');
  fireEvent.click(await screen.findByRole('button', { name: 'Save HSR Smash Cup' }));
  fireEvent.click(screen.getByLabelText('Saved'));
  expect(screen.getByText('1 tournament')).toBeInTheDocument();
});

test('asks a visitor to sign in, then lets a player register and cancel', async () => {
  open('/tournaments/hsr-smash-cup');
  fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
  fireEvent.change(await screen.findByLabelText('Your name'), { target: { value: 'Asha' } });
  click('Continue');

  fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
  click('Next');
  click('Confirm registration');
  expect(await screen.findByText('28 of 32 entered')).toBeInTheDocument();
  click('Entries (28)');
  expect(screen.getByText('Asha (you)')).toBeInTheDocument();

  click('Cancel registration');
  expect(await screen.findByText('27 of 32 entered')).toBeInTheDocument();
});

test('a team picks a name and squad, and the fee is split between players', async () => {
  signedIn();
  open('/tournaments/gully-t10');
  fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
  click('Next');
  expect(screen.getByRole('alert')).toHaveTextContent('Enter your team name');
  fireEvent.change(screen.getByLabelText('Team name'), { target: { value: 'Riverside' } });
  click('Next');
  expect(screen.getByRole('alert')).toHaveTextContent('already entered');
  fireEvent.change(screen.getByLabelText('Team name'), { target: { value: 'Bengal Tigers' } });
  click('Next');
  expect(screen.getByRole('button', { name: 'Remove a player' })).toBeDisabled();
  click('Add a player');
  click('Next');
  expect(screen.getByText('12 players')).toBeInTheDocument();
  expect(screen.getByText('₹167 each')).toBeInTheDocument();
  click('Confirm registration');
  expect(await screen.findByText('10 of 16 entered')).toBeInTheDocument();
});

test('does not allow registration when full or already being played', async () => {
  const { unmount } = open('/tournaments/turf-fives');
  expect(await screen.findByRole('button', { name: 'Tournament is full' })).toBeDisabled();
  unmount();
  open('/tournaments/riverside-cup');
  expect(await screen.findByRole('button', { name: 'Entries are closed' })).toBeDisabled();
});

test('entering a score on the home page moves the winner forward', async () => {
  open('/');
  await screen.findByText('HSR Smash Cup');
  const semis = () => within(screen.getByRole('heading', { name: 'Semi-finals' }).closest('section'));
  expect(semis().queryByText('Harbour')).not.toBeInTheDocument();
  click(/Harbour against/);
  const [a, b] = screen.getAllByRole('spinbutton');
  fireEvent.change(a, { target: { value: '2' } });
  fireEvent.change(b, { target: { value: '2' } });
  click('Save result');
  expect(screen.getByRole('alert')).toHaveTextContent("can't end level");
  fireEvent.change(b, { target: { value: '1' } });
  click('Save result');
  await waitFor(() => expect(semis().getByText('Harbour')).toBeInTheDocument());
});

test('an organiser takes payments and posts an update', async () => {
  signedIn();
  localStorage.setItem('ss.created', JSON.stringify([{
    id: 'my-1', name: 'Lake Cup', sport: 'Football', city: 'Bhopal', state: 'MP', venue: 'Lake', start: '2099-01-01', end: '2099-01-02', fee: 500, capacity: 8,
    prizes: {}, about: 'A cup', rules: [], organiser: { name: 'Asha' }, guests: ['Reds', 'Blues'], draw: null, desk: {}, news: [], mine: true,
  }]));
  open('/tournaments/my-1?tab=manage');
  fireEvent.click((await screen.findAllByRole('button', { name: 'Paid' }))[0]);
  await waitFor(() => expect(screen.getAllByRole('button', { name: 'Paid' })[0]).toHaveAttribute('aria-pressed', 'true'));
  expect(screen.getByText('Collected').nextSibling).toHaveTextContent('₹500');
  fireEvent.change(screen.getByLabelText(/Message/), { target: { value: 'Kick-off moves to 10 am' } });
  click('Post update');
  await screen.findByText('Update posted');
  click('Overview');
  expect(screen.getByText(/Kick-off moves to 10 am/)).toBeInTheDocument();
});

test('a visitor writes a post on the player board', async () => {
  open('/players');
  fireEvent.click(await screen.findByRole('button', { name: 'Write a post' }));
  click('Publish post');
  expect(screen.getByRole('alert')).toHaveTextContent('Fill in every box');
  [['Your name or team', 'Asha'], ['City', 'Bhopal'], ['When you play', 'Sundays'], ['What you need', 'Doubles partner']].forEach(([label, value]) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  );
  click('Publish post');
  expect(screen.getByText('Doubles partner')).toBeInTheDocument();
});

test('the replay jumps to a goal and the score follows', async () => {
  open('/replay');
  fireEvent.change(await screen.findByLabelText('Match time'), { target: { value: '90' } });
  expect(screen.getByText('Riverside', { selector: '.board-team' }).parentElement).toHaveTextContent('2 : 1');
});

test('shows a helpful page for an unknown address', () => {
  open('/nowhere');
  expect(screen.getByText('Out of bounds')).toBeInTheDocument();
});
