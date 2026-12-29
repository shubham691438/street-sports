import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );

beforeEach(() => {
  localStorage.clear();
  // newer browsers return a promise from scrollTo
  window.scrollTo = jest.fn(() => Promise.resolve());
});

test('filters tournaments by sport and by fee', async () => {
  open('/tournaments?sport=Chess');
  expect(await screen.findByText('Open Board Rapid')).toBeInTheDocument();
  expect(screen.queryByText('HSR Smash Cup')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /^All/ }));
  fireEvent.change(screen.getByLabelText('Entry fee'), { target: { value: 'free' } });
  expect(screen.getByText('1 tournament')).toBeInTheDocument();
});

test('saves a tournament', async () => {
  open('/tournaments');
  fireEvent.click(await screen.findByRole('button', { name: 'Save HSR Smash Cup' }));
  fireEvent.click(screen.getByLabelText('Saved'));
  expect(screen.getByText('1 tournament')).toBeInTheDocument();
});

test('asks a visitor to sign in, then lets them register and cancel', async () => {
  open('/tournaments/hsr-smash-cup');
  fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
  fireEvent.change(await screen.findByLabelText('Your name'), { target: { value: 'Asha' } });
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

  fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Confirm registration' }));
  expect(await screen.findByText('28 of 32 entered')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Entries (28)' }));
  expect(screen.getByText('Asha (you)')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Cancel registration' }));
  expect(await screen.findByText('27 of 32 entered')).toBeInTheDocument();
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
  fireEvent.click(await screen.findByRole('button', { name: /Harbour against/ }));
  const [a, b] = screen.getAllByRole('spinbutton');
  fireEvent.change(a, { target: { value: '2' } });
  fireEvent.change(b, { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save result' }));
  expect(screen.getByRole('alert')).toHaveTextContent("can't end level");
  fireEvent.change(b, { target: { value: '1' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save result' }));
  await waitFor(() => expect(semis().getByText('Harbour')).toBeInTheDocument());
});

test('shows a helpful page for an unknown address', () => {
  open('/nowhere');
  expect(screen.getByText('Out of bounds')).toBeInTheDocument();
});
