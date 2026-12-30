import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ContentCard from '../src/components/ContentCard'
import { clearProducts } from '../src/components/products'

afterEach(() => {
  cleanup()
  clearProducts()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('ContentCard', () => {
  it('shows loading cards until products arrive', async () => {
    let resolveFetch!: (response: Partial<Response>) => void
    vi.stubGlobal('fetch', vi.fn(() => new Promise(resolve => { resolveFetch = resolve })))

    const { container } = render(<ContentCard type="ram" name="Memorias RAM" />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando Memorias RAM')
    expect(container.querySelectorAll('.card-skeleton')).toHaveLength(4)
    expect(container.querySelector('.content-card-container')).toHaveAttribute('aria-busy', 'true')

    await act(async () => {
      resolveFetch({ json: async () => [{
        id: '1',
        product_name: 'Memoria RAM',
        product_price: '50 €',
        product_img: '/ram.jpg',
        product_link: 'memoria-ram',
        product_type: 'ram',
      }] })
    })

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(container.querySelectorAll('.card-skeleton')).toHaveLength(0)
    expect(screen.getByText('Memoria RAM')).toBeInTheDocument()
    expect(container.querySelector('.content-card-container')).toHaveAttribute('aria-busy', 'false')
  })

  it('stops loading when every retry fails', async () => {
    vi.useFakeTimers()
    const request = vi.fn().mockRejectedValue(new Error('API unavailable'))
    vi.stubGlobal('fetch', request)
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(<ContentCard type="ram" name="Memorias RAM" />)

    await act(() => vi.runAllTimersAsync())

    expect(request).toHaveBeenCalledTimes(6)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(container.querySelectorAll('.card-skeleton')).toHaveLength(0)
    expect(logError).toHaveBeenCalled()
  })

  it('opens the selected product after loading the API response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      json: async () => ({ data: [{
        id: '1',
        product_name: 'Memoria RAM',
        product_price: 50,
        product_img: '/ram.jpg',
        product_link: '/memoria-ram',
        product_type: 'ram',
      }] }),
    }))
    render(<ContentCard type="ram" name="Memorias RAM" />)
    const link = await screen.findByRole('link', { name: /Memoria RAM/ })
    expect(link).toHaveAttribute('href', 'https://www.pccomponentes.com/memoria-ram')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('shares one request between categories, retrying after a 429', async () => {
    vi.useFakeTimers()
    const product = { product_price: 50, product_img: '/img.jpg', product_link: '/producto' }
    const request = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValue({ ok: true, json: async () => ({ data: [
        { ...product, id: '1', product_name: 'Modulo DDR5', product_type: 'ram' },
        { ...product, id: '2', product_name: 'Raton optico', product_type: 'ratones' },
      ] }) })
    vi.stubGlobal('fetch', request)

    render(<>
      <ContentCard type="ram" name="Memorias RAM" />
      <ContentCard type="ratones" name="Ratones" />
    </>)
    await act(() => vi.runAllTimersAsync())

    expect(request).toHaveBeenCalledTimes(2)
    expect(screen.getAllByText('Modulo DDR5')).toHaveLength(1)
    expect(screen.getAllByText('Raton optico')).toHaveLength(1)
  })
})
