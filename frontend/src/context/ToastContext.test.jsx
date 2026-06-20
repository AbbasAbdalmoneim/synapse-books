import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider, useToast } from './ToastContext';

function TestHarness() {
  const { toasts, addToast, removeToast } = useToast();
  return (
    <div>
      <p data-testid="count">{toasts.length}</p>
      <ul>
        {toasts.map((t) => (
          <li key={t.id} data-testid={`toast-${t.id}`}>
            {t.message} ({t.type})
            <button onClick={() => removeToast(t.id)}>x</button>
          </li>
        ))}
      </ul>
      <button onClick={() => addToast({ message: 'Hello' })}>add info</button>
      <button onClick={() => addToast({ message: 'Success!', type: 'success' })}>add success</button>
      <button onClick={() => addToast({ message: 'Oops!', type: 'error' })}>add error</button>
    </div>
  );
}

function renderWithProvider() {
  return render(
    <ToastProvider>
      <TestHarness />
    </ToastProvider>
  );
}

describe('ToastContext', () => {
  it('starts with zero toasts', () => {
    renderWithProvider();
    expect(screen.getByTestId('count').textContent).toBe('0');
  });

  it('adds a toast', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await user.click(screen.getByText('add info'));

    expect(screen.getByTestId('count').textContent).toBe('1');
    expect(screen.getByText('Hello (info)')).toBeInTheDocument();
  });

  it('adds multiple toasts', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await user.click(screen.getByText('add info'));
    await user.click(screen.getByText('add success'));
    await user.click(screen.getByText('add error'));

    expect(screen.getByTestId('count').textContent).toBe('3');
  });

  it('removes a toast when removeToast is called', async () => {
    const user = userEvent.setup();
    renderWithProvider();

    await user.click(screen.getByText('add info'));
    expect(screen.getByTestId('count').textContent).toBe('1');

    await user.click(screen.getByText('x'));
    expect(screen.getByTestId('count').textContent).toBe('0');
  });

  it('auto-dismisses toast after duration', () => {
    vi.useFakeTimers();
    let addToastRef;
    let toastsRef;
    function TestFixture() {
      const ctx = useToast();
      addToastRef = ctx.addToast;
      toastsRef = ctx;
      return <p data-testid="count">{ctx.toasts.length}</p>;
    }
    render(
      <ToastProvider>
        <TestFixture />
      </ToastProvider>
    );

    act(() => { addToastRef({ message: 'Auto dismiss' }); });
    expect(screen.getByTestId('count').textContent).toBe('1');
    expect(toastsRef.toasts).toHaveLength(1);

    act(() => { vi.advanceTimersByTime(4000); });

    expect(screen.getByTestId('count').textContent).toBe('0');
    expect(toastsRef.toasts).toHaveLength(0);
    vi.useRealTimers();
  });

  it('throws when useToast is used outside provider', () => {
    function BadComponent() {
      useToast();
      return null;
    }

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<BadComponent />)).toThrow('useToast must be used within ToastProvider');
    consoleSpy.mockRestore();
  });
});
