import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiFetch, toAbsoluteUrl } from './api';

const mockOkJson = (body) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });

const mockResponse = (overrides = {}) =>
  Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}), ...overrides });

beforeEach(() => {
  globalThis.fetch = vi.fn();
});

describe('toAbsoluteUrl', () => {
  it('returns null for empty input', () => {
    expect(toAbsoluteUrl(null)).toBeNull();
    expect(toAbsoluteUrl('')).toBeNull();
  });

  it('passes through absolute URLs', () => {
    expect(toAbsoluteUrl('https://example.com/img.png')).toBe('https://example.com/img.png');
    expect(toAbsoluteUrl('http://localhost/img.png')).toBe('http://localhost/img.png');
  });

  it('prepends API_BASE for relative paths', () => {
    const result = toAbsoluteUrl('/api/books');
    expect(result).toMatch(/^http:\/\/localhost:4000\/api\/books$/);
  });
});

describe('apiFetch', () => {
  it('sends GET request and returns response', async () => {
    const body = { books: [] };
    globalThis.fetch.mockResolvedValueOnce(mockOkJson(body));

    const res = await apiFetch('/api/books');
    const data = await res.json();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/books'),
      expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    );
    expect(data).toEqual(body);
  });

  it('injects Bearer token when present in localStorage', async () => {
    localStorage.setItem('synapse_token', 'test-token');
    globalThis.fetch.mockResolvedValueOnce(mockResponse());

    await apiFetch('/api/progress');

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
      })
    );
  });

  it('does not inject Authorization header when no token', async () => {
    globalThis.fetch.mockResolvedValueOnce(mockResponse());

    await apiFetch('/api/public');

    const callHeaders = globalThis.fetch.mock.calls[0][1].headers;
    expect(callHeaders.Authorization).toBeUndefined();
  });

  it('does not set Content-Type for FormData body', async () => {
    const formData = new FormData();
    globalThis.fetch.mockResolvedValueOnce(mockResponse());

    await apiFetch('/api/upload', { method: 'POST', body: formData });

    const callHeaders = globalThis.fetch.mock.calls[0][1].headers;
    expect(callHeaders['Content-Type']).toBeUndefined();
  });

  it('clears the token on 401 without reloading the page', async () => {
    // AuthContext handles the logged-out state, so apiFetch must NOT reload.
    localStorage.setItem('synapse_token', 'expired-token');
    globalThis.fetch.mockResolvedValueOnce(mockResponse({ ok: false, status: 401 }));

    await apiFetch('/api/protected');

    expect(localStorage.getItem('synapse_token')).toBeNull();
    expect(window.location.reload).not.toHaveBeenCalled();
  });

  it('does not reload on 401 when no token was set', async () => {
    globalThis.fetch.mockResolvedValueOnce(mockResponse({ ok: false, status: 401 }));

    await apiFetch('/api/protected');

    expect(window.location.reload).not.toHaveBeenCalled();
  });

  it('merges custom headers with defaults', async () => {
    localStorage.setItem('synapse_token', 'tok');
    globalThis.fetch.mockResolvedValueOnce(mockResponse());

    await apiFetch('/api/books', {
      headers: { 'X-Custom': 'val' },
    });

    const callHeaders = globalThis.fetch.mock.calls[0][1].headers;
    expect(callHeaders['Content-Type']).toBe('application/json');
    expect(callHeaders.Authorization).toBe('Bearer tok');
    expect(callHeaders['X-Custom']).toBe('val');
  });
});
