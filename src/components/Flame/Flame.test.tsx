// @vitest-environment jsdom
import type { ReactElement } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Flame from './Flame'

describe('Flame', () => {
    afterEach(cleanup)

    it('draws a flame with an outer and an inner part', () => {
        const { container } = render(<Flame game="cifras" lit />)

        const svg = container.querySelector('svg')
        expect(svg).not.toBeNull()
        expect(svg?.querySelectorAll('path')).toHaveLength(2)
    })

    it('is hidden from screen readers, because the number already says the streak', () => {
        const { container } = render(<Flame game="letras" lit />)

        expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    })

    it('says whether it is lit', () => {
        const { container, rerender } = render(<Flame game="cifras" lit />)
        expect(container.querySelector('svg')?.getAttribute('data-lit')).toBe('true')

        rerender(<Flame game="cifras" lit={false} />)
        expect(container.querySelector('svg')?.getAttribute('data-lit')).toBe('false')
    })

    it('uses a different look for each game and for a streak at 0', () => {
        const classOf = (element: ReactElement) => render(element).container.querySelector('svg')?.getAttribute('class')

        const cifras = classOf(<Flame game="cifras" lit />)
        const letras = classOf(<Flame game="letras" lit />)
        const out = classOf(<Flame game="cifras" lit={false} />)

        expect(new Set([cifras, letras, out]).size).toBe(3)
    })
})
