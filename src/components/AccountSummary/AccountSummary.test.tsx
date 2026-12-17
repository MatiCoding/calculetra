// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import type { AuthUser } from '../../auth/api/auth'
import { fakeUser } from '../../test/fakeUser'
import AccountSummary from './AccountSummary'

// The summary links to the stats page, so it needs a router.
function renderSummary(user: AuthUser = fakeUser()) {
    render(<MemoryRouter><AccountSummary user={user} /></MemoryRouter>)
}

describe('AccountSummary', () => {
    afterEach(cleanup)

    it('says hello with the part of the email before the @', () => {
        renderSummary(fakeUser({ email: 'ana@example.com' }))

        expect(screen.getByRole('heading', { name: 'Hola, ana' })).toBeTruthy()
    })

    it('links to the stats page', () => {
        renderSummary()

        expect(screen.getByRole('link', { name: 'Ver tus estadísticas' }).getAttribute('href')).toBe('/stats')
    })

    it('no longer shows the stats that were coming', () => {
        renderSummary()

        expect(screen.queryByRole('listitem')).toBeNull()
        expect(screen.queryByText('Aquí verás tus estadísticas cuando lleguen.')).toBeNull()
    })

    it('explains why there is no password to users who log in with a provider', () => {
        renderSummary(fakeUser({ hasPassword: false, providers: ['google'] }))

        expect(screen.getByText(/no tienes contraseña en Calculetra/)).toBeTruthy()
    })

    it('does not show that note to users with a password', () => {
        renderSummary()

        expect(screen.queryByText(/no tienes contraseña en Calculetra/)).toBeNull()
    })
})
