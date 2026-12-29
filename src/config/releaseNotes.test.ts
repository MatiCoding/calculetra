import { describe, expect, it } from 'vitest';
import { APP_VERSION } from './version';
import { LANGUAGES } from '../i18n/languages';
import { RELEASE_NOTES, notesFor, releaseUrl } from './releaseNotes';

describe('RELEASE_NOTES', () => {
    // If this fails after changing the version in package.json, add the notes of the new version.
    it('has the notes of the current version of the app', () => {
        expect(notesFor(APP_VERSION)).toBeDefined();
    });

    it('has each version only once', () => {
        const versions = RELEASE_NOTES.map((notes) => notes.version);
        expect(new Set(versions).size).toBe(versions.length);
    });

    it.each(RELEASE_NOTES)('has a valid version and date in $version', (notes) => {
        expect(notes.version).toMatch(/^\d+\.\d+\.\d+$/);
        expect(notes.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(Number.isNaN(new Date(`${notes.date}T00:00:00Z`).getTime())).toBe(false);
    });

    it.each(RELEASE_NOTES)('says at least one thing in $version, in every language', (notes) => {
        const lines = [...notes.added, ...notes.changed, ...notes.fixed];
        expect(lines.length).toBeGreaterThan(0);
        for (const line of lines) {
            for (const { code } of LANGUAGES) expect(line[code].trim()).not.toBe('');
        }
    });

    it('has the newest version first', () => {
        const dates = RELEASE_NOTES.map((notes) => notes.date);
        expect(dates).toEqual([...dates].sort().reverse());
    });
});

describe('notesFor', () => {
    it('finds the notes of a version', () => {
        expect(notesFor('0.9.0')?.date).toBe('2026-12-19');
    });

    it('gives undefined for a version without notes', () => {
        expect(notesFor('0.0.1')).toBeUndefined();
    });
});

describe('releaseUrl', () => {
    it('points to the release of that version on GitHub', () => {
        expect(releaseUrl('0.9.0')).toBe('https://github.com/MatiCoding/calculetra/releases/tag/v0.9.0');
    });
});
