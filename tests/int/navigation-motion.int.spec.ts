import React from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { BackToTop } from '@/components/BackToTop'

vi.mock('geist/font/mono', () => ({ GeistMono: { variable: '' } }))
vi.mock('geist/font/sans', () => ({ GeistSans: { variable: '' } }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }))
vi.mock('@/components/AdminBar', () => ({ AdminBar: () => null }))
vi.mock('@/Footer/Component', () => ({ Footer: () => null }))
vi.mock('@/Header/Component', () => ({ Header: () => React.createElement('header') }))
vi.mock('@/providers', () => ({
  Providers: ({ children }: { children: React.ReactNode }) => children,
}))

import RootLayout from '@/app/(frontend)/layout'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

test('skip link precedes the header and targets the focusable content on every page', async () => {
  const layout = await RootLayout({ children: React.createElement('main', null, 'Contenido') })
  const { container } = render(layout.props.children[1].props.children)
  const link = screen.getByRole('link', { name: 'Saltar al contenido principal' })
  const target = container.querySelector(link.getAttribute('href')!) as HTMLElement
  expect(target.tabIndex).toBe(-1)
  expect(target.querySelector('main')?.textContent).toBe('Contenido')
  expect(
    link.compareDocumentPosition(container.querySelector('header')!) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
})

test.each([true, false])(
  'back to top restores focus before scrolling (reduced motion: %s)',
  (reducedMotion) => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 600 })
    const scrollTo = vi.fn(() => {
      Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
      fireEvent.scroll(window)
    })
    vi.stubGlobal('scrollTo', scrollTo)
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: reducedMotion })),
    )
    render(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(
          'a',
          { className: 'skip-link', href: '#main-content' },
          'Saltar al contenido principal',
        ),
        React.createElement(BackToTop),
      ),
    )
    const button = screen.getByRole('button', { name: 'Volver arriba' })
    button.focus()
    fireEvent.click(button)
    expect(document.activeElement).toBe(
      screen.getByRole('link', { name: 'Saltar al contenido principal' }),
    )
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
    expect(screen.queryByRole('button', { name: 'Volver arriba' })).toBeNull()
    vi.unstubAllGlobals()
  },
)

test('decorative hover movement is restricted to fine hover devices and archive has no entrance animation', () => {
  const css = postcss.parse(readFileSync('src/app/(frontend)/globals.css', 'utf8'))
  const selectors = [
    '.button-link:hover',
    '.work-card a:hover .work-card__photo',
    '.category-list a:hover',
    '.random-work-button:hover:not(:disabled)',
    '.archive-loader button:hover',
    '.back-to-top:hover',
  ]
  for (const selector of selectors) {
    const rules: postcss.Rule[] = []
    css.walkRules(selector, (rule) => {
      rules.push(rule)
    })
    expect(rules).toHaveLength(1)
    expect(rules[0].parent?.type).toBe('atrule')
    expect((rules[0].parent as postcss.AtRule).params).toBe('(hover: hover) and (pointer: fine)')
  }
  expect(css.toString()).not.toContain('archive-in')
})
