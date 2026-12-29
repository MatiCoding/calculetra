import { Fragment, type ReactNode } from 'react';
import { useTranslation } from './context/useTranslation';
import type { TextKey } from './texts/types';
import type { Values } from './translate';

type Props = {
    id: TextKey;
    values?: Values;                    // The gaps that are plain text, like in t().
    nodes: Record<string, ReactNode>;   // The gaps that are more than text: a bold word, a link...
};

// A text with a piece that is not plain text. The piece goes in a gap of the text, so each
// language puts it where it needs it: 'Nuevas letras en {time}' with time: <b>05:12:33</b>.
function RichText({ id, values, nodes }: Props) {
    const { t } = useTranslation();
    // t() leaves the gaps without a value as they are. Splitting with a group keeps
    // their names in the odd positions: ['Nuevas letras en ', 'time', ''].
    const parts = t(id, values).split(/\{(\w+)\}/);

    return parts.map((part, index) => (
        <Fragment key={index}>{index % 2 === 0 ? part : nodes[part]}</Fragment>
    ));
}

export default RichText;
