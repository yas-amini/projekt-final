import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import App from '../App';
import Home from './Home';
import ProductDetailPage from './ProductDetailPage';
import SearchResultsPage from './SearchResultsPage';

vi.mock('../components/HeroSection', () => ({ default: () => null }));

const product = {
  id: 1, name: 'Testtröja', slug: 'testtroja', price: 100,
  image: '/images/stickat.webp', description: 'En tröja.',
};
const response = (data, status = 200) => ({
  ok: status >= 200 && status < 300, status,
  json: async () => data,
});

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
  vi.stubGlobal('scrollTo', vi.fn());
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderProduct(path = '/products/testtroja') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Link to="/products/testtroja">Öppna testtröjan</Link>
      <Link to="/products/annan">Öppna annan produkt</Link>
      <Routes>
        <Route path="/products/:slug" element={<ProductDetailPage onAdd={vi.fn()} />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('homepage', () => {
  it('shows an HTTP error instead of crashing and supports retry', async () => {
    fetch.mockResolvedValueOnce(response({ error: 'Server error' }, 500))
      .mockResolvedValueOnce(response([product]));
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(screen.getByRole('status').textContent).toContain('Laddar');
    expect((await screen.findByRole('alert')).textContent).toContain('Kunde inte');
    fireEvent.click(screen.getByRole('button', { name: 'Försök igen' }));
    expect(await screen.findByText('Testtröja')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('handles a successful response with an unexpected data shape', async () => {
    fetch.mockResolvedValue(response({ error: 'Unexpected object' }));
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('shows a network error', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});

describe('search', () => {
  it('distinguishes a server failure from an empty result and retries', async () => {
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(response([]));
    render(<MemoryRouter initialEntries={['/search?q=jeans']}><SearchResultsPage /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByText('Inga produkter matchade din sökning.')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Försök igen' }));
    expect(await screen.findByText('Inga produkter matchade din sökning.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('does not request results for an empty query', () => {
    render(<MemoryRouter initialEntries={['/search']}><SearchResultsPage /></MemoryRouter>);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('product details', () => {
  it('recovers when navigating from a failed product to a valid one', async () => {
    fetch.mockImplementation(async url => response(
      url.endsWith('/products') ? [] : url.endsWith('/annan') ? {} : product,
      url.endsWith('/annan') ? 500 : 200,
    ));
    renderProduct('/products/annan');
    expect(await screen.findByRole('alert')).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Öppna testtröjan' }));
    expect(await screen.findByRole('heading', { name: product.name })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('aborts old requests and ignores responses arriving after navigation', async () => {
    let resolveOld;
    let oldSignal;
    fetch.mockImplementation((url, options) => {
      if (url.endsWith('/products/annan')) {
        oldSignal = options.signal;
        return new Promise(resolve => { resolveOld = resolve; });
      }
      return Promise.resolve(response(url.endsWith('/products') ? [] : product));
    });
    renderProduct('/products/annan');
    fireEvent.click(screen.getByRole('link', { name: 'Öppna testtröjan' }));
    expect(await screen.findByRole('heading', { name: product.name })).toBeTruthy();
    expect(oldSignal.aborted).toBe(true);
    await act(async () => {
      resolveOld(response({ ...product, name: 'Gammal produkt' }));
    });
    expect(screen.queryByRole('heading', { name: 'Gammal produkt' })).toBeNull();
    expect(screen.getByRole('heading', { name: product.name })).toBeTruthy();
  });

  it('keeps the main product visible if recommendations fail', async () => {
    fetch.mockImplementation(async url => response(
      url.endsWith('/products') ? {} : product,
      url.endsWith('/products') ? 500 : 200,
    ));
    renderProduct();
    expect(await screen.findByRole('heading', { name: product.name })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows a useful not-found message for a missing product', async () => {
    fetch.mockImplementation(async url => response(
      url.endsWith('/products') ? [] : {}, url.endsWith('/products') ? 200 : 404,
    ));
    renderProduct();
    expect(await screen.findByRole('heading', { name: 'Produkt hittades inte.' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Tillbaka till kollektionen' })).toBeTruthy();
  });

  it('can retry a failed product request', async () => {
    let attempts = 0;
    fetch.mockImplementation(async url => {
      if (url.endsWith('/products')) return response([]);
      return ++attempts === 1 ? response({}, 500) : response(product);
    });
    renderProduct();
    await screen.findByRole('alert');
    fireEvent.click(screen.getByRole('button', { name: 'Försök igen' }));
    expect(await screen.findByRole('heading', { name: product.name })).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });
});

it('provides a fallback page for unknown URLs', () => {
  fetch.mockResolvedValue(response({ publicDemo: true }));
  render(<MemoryRouter initialEntries={['/unknown']}><App /></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Sidan hittades inte' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Till startsidan' }).getAttribute('href')).toBe('/');
});

it.each(['/admin/products', '/admin/products/new'])(
  'does not mount an admin page in public mode: %s', async path => {
    fetch.mockResolvedValue(response({ publicDemo: true }));
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Sidan hittades inte' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Administration' })).toBeNull();
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/config']);
  },
);

it('preserves local admin functionality', async () => {
  fetch.mockImplementation(async url => response(url === '/api/config'
    ? { publicDemo: false } : [product]));
  render(<MemoryRouter initialEntries={['/admin/products']}><App /></MemoryRouter>);
  expect(await screen.findByRole('heading', { name: 'Administration' })).toBeTruthy();
  expect(await screen.findByText(product.name)).toBeTruthy();
});

it('fails closed when the server mode cannot be loaded', async () => {
  fetch.mockRejectedValue(new TypeError('Failed to fetch'));
  render(<MemoryRouter initialEntries={['/admin/products/new']}><App /></MemoryRouter>);
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByRole('heading', { name: 'Administration' })).toBeNull();
});
