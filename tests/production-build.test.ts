import { afterEach, describe, expect, it } from 'vitest';
import { build, type Rolldown } from 'vite';

// Builds the app like the deploy workflow does and reads the generated JavaScript.
// Values in process.env win over .env files, so a local .env.local
// cannot change the result of these tests.
async function buildJs(flag: string): Promise<string> {
    process.env.VITE_UNDER_CONSTRUCTION = flag;

    // Fake Supabase values. Without them supabaseClient.ts always throws, and
    // the minifier removes everything after that throw from the bundle.
    process.env.VITE_SUPABASE_URL = 'https://test.supabase.co';
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';

    const result = await build({
        mode: 'production',
        logLevel: 'silent',
        build: { write: false },
    });
    const outputs = (Array.isArray(result) ? result : [result]) as Rolldown.RolldownOutput[];

    return outputs
        .flatMap((output) => output.output)
        .filter((file) => file.type === 'chunk')
        .map((chunk) => chunk.code)
        .join('\n');
}

// The texts of every page are always in the bundle, in src/i18n/texts. So the tests look for
// something that is written only in the code of each page.
const CONSTRUCTION_PAGE = '🚧';
const GAME = 'intro-magnet';

describe('production build', () => {
    afterEach(() => {
        delete process.env.VITE_UNDER_CONSTRUCTION;
        delete process.env.VITE_SUPABASE_URL;
        delete process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    });

    it('ships only the under construction page when the flag is on', async () => {
        const js = await buildJs('true');

        // Not toContain: if it fails, it prints the whole bundle.
        expect(js.includes(CONSTRUCTION_PAGE)).toBe(true);
        expect(js.includes(GAME)).toBe(false);
    }, 30_000);

    it('ships only the game when the flag is off', async () => {
        const js = await buildJs('false');

        expect(js.includes(GAME)).toBe(true);
        expect(js.includes(CONSTRUCTION_PAGE)).toBe(false);
    }, 30_000);
});
