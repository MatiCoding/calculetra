// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { fakeDialog } from '../../test/fakeDialog';
import { InEnglish } from '../../test/inEnglish';
import { RELEASE_NOTES, type ReleaseNotes } from '../../config/releaseNotes';
import VersionDialog from './VersionDialog';

// Notes made up for the tests, so they do not change with each release.
const TEST_NOTES: ReleaseNotes = {
    version: '9.9.9',
    date: '2026-12-19',
    added: [
        { es: 'Una cosa nueva.', en: 'A new thing.' },
        { es: 'Otra cosa nueva.', en: 'Another new thing.' },
    ],
    changed: [{ es: 'Algo que cambia.', en: 'Something that changes.' }],
    fixed: [],
};

function renderDialog(props: Partial<Parameters<typeof VersionDialog>[0]> = {}) {
    const onClose = vi.fn();
    const utils = render(<VersionDialog open version="9.9.9" onClose={onClose} {...props} />);
    return { ...utils, onClose };
}

describe('VersionDialog', () => {
    beforeAll(() => {
        fakeDialog();
        RELEASE_NOTES.unshift(TEST_NOTES);
    });

    afterEach(cleanup);

    it('opens a dialog named after the version', () => {
        renderDialog();

        const dialog = screen.getByRole('dialog', { name: 'Novedades de la v9.9.9' });
        expect(dialog.hasAttribute('open')).toBe(true);
    });

    it('is in the language of the app', () => {
        render(<InEnglish><VersionDialog open version="9.9.9" onClose={vi.fn()} /></InEnglish>);

        expect(screen.getByRole('dialog', { name: 'What’s new in v9.9.9' })).toBeTruthy();
        expect(screen.getByText('19 December 2026')).toBeTruthy();
        const added = screen.getByRole('region', { name: 'New' });
        expect(within(added).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['A new thing.', 'Another new thing.']);
        expect(screen.getByRole('link', { name: 'See the release on GitHub' })).toBeTruthy();
    });

    it('is closed when open is false', () => {
        renderDialog({ open: false });

        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('shows the date of the release in Spanish', () => {
        renderDialog();

        expect(screen.getByText('19 de diciembre de 2026')).toBeTruthy();
    });

    it('lists what is new and what changed', () => {
        renderDialog();

        const added = screen.getByRole('region', { name: 'Nuevo' });
        expect(within(added).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
            'Una cosa nueva.',
            'Otra cosa nueva.',
        ]);

        const changed = screen.getByRole('region', { name: 'Cambiado' });
        expect(within(changed).getByText('Algo que cambia.')).toBeTruthy();
    });

    it('does not show a section with nothing in it', () => {
        renderDialog();

        expect(screen.queryByRole('region', { name: 'Arreglado' })).toBeNull();
    });

    it('links to the release on GitHub in a new tab, safely', () => {
        renderDialog();

        const link = screen.getByRole('link', { name: 'Ver la release en GitHub' });
        expect(link.getAttribute('href')).toBe('https://github.com/MatiCoding/calculetra/releases/tag/v9.9.9');
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });

    it('calls onClose with the "Cerrar" button', () => {
        const { onClose } = renderDialog();

        fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));

        expect(onClose).toHaveBeenCalledOnce();
    });

    it('calls onClose when the dialog closes, for example with Escape', () => {
        const { onClose } = renderDialog();

        (screen.getByRole('dialog') as HTMLDialogElement).close();

        expect(onClose).toHaveBeenCalledOnce();
    });

    it('still shows the title and the link for a version without notes', () => {
        renderDialog({ version: '0.0.1' });

        expect(screen.getByRole('dialog', { name: 'Novedades de la v0.0.1' })).toBeTruthy();
        expect(screen.queryByRole('list')).toBeNull();
        expect(screen.getByRole('link', { name: 'Ver la release en GitHub' })).toBeTruthy();
    });
});
