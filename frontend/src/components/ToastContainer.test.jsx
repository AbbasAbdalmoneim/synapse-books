import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider, useToast } from '../context/ToastContext';
import ToastContainer from './ToastContainer';

function TestFixture() {
  const { addToast } = useToast();
  return (
    <>
      <button onClick={() => addToast({ message: 'Test toast', type: 'info' })}>
        add
      </button>
      <ToastContainer />
    </>
  );
}

function renderWithProvider() {
  return render(
    <ToastProvider>
      <TestFixture />
    </ToastProvider>
  );
}

describe('ToastContainer', () => {
  it('renders nothing when there are no toasts', () => {
    const { container } = render(
      <ToastProvider>
        <ToastContainer />
      </ToastProvider>
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders toast message and dismisses on x click', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await user.click(screen.getByText('add'));
    expect(screen.getByText('Test toast')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '' }));
    expect(screen.queryByText('Test toast')).not.toBeInTheDocument();
  });
});
