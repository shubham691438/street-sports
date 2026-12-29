import { fireEvent, render, screen } from '@testing-library/react';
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

test('filters tournaments by sport', async () => {
  open('/tournaments?sport=Chess');
  expect(await screen.findByText('Open Board Rapid')).toBeInTheDocument();
  expect(screen.queryByText('HSR Smash Cup')).not.toBeInTheDocument();
});

test('asks a visitor to sign in, then lets them register and cancel', async () => {
  open('/tournaments/hsr-smash-cup');
  fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Start playing' }));

  fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
  expect(await screen.findByText(/28 of 32 registered/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Cancel registration' }));
  expect(await screen.findByText(/27 of 32 registered/)).toBeInTheDocument();
});

test('does not allow registration when a tournament is full', async () => {
  open('/tournaments/turf-fives');
  expect(await screen.findByRole('button', { name: 'Tournament is full' })).toBeDisabled();
});

test('shows a helpful page for an unknown address', () => {
  open('/nowhere');
  expect(screen.getByText('Out of bounds')).toBeInTheDocument();
});
