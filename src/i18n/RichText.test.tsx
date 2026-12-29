// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { InEnglish } from '../test/inEnglish';
import RichText from './RichText';

afterEach(cleanup);

describe('RichText', () => {
    it('puts the piece in the gap of the text', () => {
        const { container } = render(<RichText id="header.account" nodes={{ name: <b>mateo</b> }} />);
        expect(container.innerHTML).toBe('Tu cuenta, <b>mateo</b>');
    });

    it('is in the language of the app', () => {
        const { container } = render(<InEnglish><RichText id="header.account" nodes={{ name: <b>mateo</b> }} /></InEnglish>);
        expect(container.innerHTML).toBe('Your account, <b>mateo</b>');
    });

    it('fills in the plain gaps too, and picks the plural', () => {
        const { container } = render(<RichText id="common.points" values={{ count: 1 }} nodes={{}} />);
        expect(container.innerHTML).toBe('1 punto');
    });
});
