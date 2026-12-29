import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

// The options of a menu, in order, to move between them with the arrows.
function menuItems(menu: HTMLElement | null): HTMLElement[] {
    return Array.from(menu?.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemradio"]') ?? []);
}

// How a menu that opens from a button works: the focus, the keyboard and when it closes.
// The user menu and the language menu use it, and each one draws its own button and options.
export function useMenu() {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuId = useId();

    // Closes the menu and, if asked, gives the focus back to the button.
    function close(focusButton: boolean) {
        setOpen(false);
        if (focusButton) buttonRef.current?.focus();
    }

    // When the menu opens, the focus goes to the chosen option or, if there is none, to the first one.
    useEffect(() => {
        if (!open) return;
        const list = menuItems(menuRef.current);
        const chosen = list.find((item) => item.getAttribute('aria-checked') === 'true');
        (chosen ?? list[0])?.focus();
    }, [open]);

    // While it is open, a click outside closes it.
    useEffect(() => {
        if (!open) return;
        function onPointerDown(event: PointerEvent) {
            if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
        }
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open]);

    // Escape closes it, and the arrows, Home and End move between the options.
    function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const list = menuItems(menuRef.current);
        const index = list.indexOf(document.activeElement as HTMLElement);
        const moves: Record<string, number> = {
            ArrowDown: (index + 1) % list.length,
            ArrowUp: (index - 1 + list.length) % list.length,
            Home: 0,
            End: list.length - 1,
        };
        if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
        } else if (event.key in moves) {
            event.preventDefault();
            list[moves[event.key]]?.focus();
        }
    }

    // Leaving the menu with Tab closes it too. A null relatedTarget means the focus went nowhere: in Safari that is
    // what happens when you press an option, and closing the menu there would lose the click.
    function onBlur(event: FocusEvent<HTMLDivElement>) {
        if (event.relatedTarget !== null && !wrapperRef.current?.contains(event.relatedTarget)) setOpen(false);
    }

    return { open, setOpen, close, menuId, wrapperRef, buttonRef, menuRef, onMenuKeyDown, onBlur };
}