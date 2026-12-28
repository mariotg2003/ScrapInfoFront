import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Card from '../src/components/Card'

const product = {
  id: '1',
  product_name: 'Procesador IntelÂ® Core',
  product_price: '199,99 €',
  product_img: '/processor.jpg',
  product_link: 'procesador-intel-core',
  product_old_price: '229,99 €',
}

afterEach(() => {
  cleanup()
})

describe('Card', () => {
  it('renders normalized product information', () => {
    render(<Card data={product} />)

    expect(screen.getByRole('img', { name: 'Procesador Intel® Core' })).toBeInTheDocument()
    expect(screen.getByText('199,99 €')).toBeInTheDocument()
    expect(screen.getByText('229,99 €')).toBeInTheDocument()
  })

  it.each(['procesador-intel-core', '/procesador-intel-core'])('opens a product with path %s', (productLink) => {
    render(<Card data={{ ...product, product_link: productLink }} />)

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', 'https://www.pccomponentes.com/procesador-intel-core')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})