import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { DismissRegular } from "@fluentui/react-icons";
import ContactForm from "./ContactForm";
import { useContacts, type ContactInput } from "../context/ContactsContext";
import "../css/Clients.css";

type AddClientModalProps = {
    onClose: () => void;
    onAdded?: (name: string) => void;
};

function AddClientModal({ onClose, onAdded }: AddClientModalProps) {
    const { addContact } = useContacts();
    const dialogRef = useRef<HTMLDivElement>(null);

    // Foco no primeiro campo ao abrir, Esc fecha, e devolve o foco ao botão que abriu o widget.
    useEffect(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        dialogRef.current?.querySelector<HTMLInputElement>("input")?.focus();

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [onClose]);

    function handleSubmit(data: ContactInput) {
        addContact(data);
        onAdded?.(data.name);
        onClose();
    }

    return createPortal(
        <div
            className="cl-overlay"
            onMouseDown={e => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="cl-modal" role="dialog" aria-modal="true" aria-labelledby="add-client-title" ref={dialogRef}>
                <div className="cl-modal-header">
                    <h3 id="add-client-title">Adicionar cliente</h3>
                    <button type="button" className="cl-icon-btn" onClick={onClose} aria-label="Fechar">
                        <DismissRegular />
                    </button>
                </div>
                <ContactForm embedded submitLabel="Salvar cliente" onSubmit={handleSubmit} onCancel={onClose} />
            </div>
        </div>,
        document.body
    );
}

export default AddClientModal;
