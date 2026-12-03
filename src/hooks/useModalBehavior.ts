import { useEffect, useRef, type RefObject } from "react";

/**
 * Comportamento comum dos pop-ups: foco no primeiro campo ao abrir, Esc fecha
 * e o foco volta ao botão que abriu o pop-up.
 */
export function useModalBehavior(dialogRef: RefObject<HTMLElement | null>, onClose: () => void) {
    // Guarda o onClose mais recente sem refazer o efeito (evita roubar o foco a cada re-render do pai)
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        dialogRef.current?.querySelector<HTMLElement>("input, textarea, select")?.focus();

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onCloseRef.current();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [dialogRef]);
}
