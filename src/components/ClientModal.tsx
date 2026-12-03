import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DismissRegular } from "@fluentui/react-icons";
import ContactForm from "./ContactForm";
import { useContacts, type Contact, type ContactInput } from "../context/ContactsContext";
import { normalizeCnpj } from "../utils/cnpj";
import "../css/Clients.css";

type ClientModalProps = {
    /** Se informado, o widget abre em modo de edição com os dados preenchidos. */
    contact?: Contact;
    onClose: () => void;
    onSaved?: (name: string, isEdit: boolean) => void;
};

function ClientModal({ contact, onClose, onSaved }: ClientModalProps) {
    const { contacts, addContact, updateContact } = useContacts();
    const dialogRef = useRef<HTMLDivElement>(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isEdit = !!contact;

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

    async function handleSubmit(data: ContactInput) {
        setError(null);

        if (!contact && contacts.some(c => c.cnpj === normalizeCnpj(data.cnpj))) {
            setError("Já existe um cliente cadastrado com esse CNPJ.");
            return;
        }

        setSubmitting(true);
        try {
            if (contact) await updateContact(contact.cnpj, data);
            else await addContact(data);
            onSaved?.(data.name, isEdit);
            onClose();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Não foi possível salvar o cliente.");
            setSubmitting(false);
        }
    }

    return createPortal(
        <div
            className="cl-overlay"
            onMouseDown={e => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="cl-modal" role="dialog" aria-modal="true" aria-labelledby="client-modal-title" ref={dialogRef}>
                <div className="cl-modal-header">
                    <h3 id="client-modal-title">{isEdit ? "Editar cliente" : "Adicionar cliente"}</h3>
                    <button type="button" className="cl-icon-btn" onClick={onClose} aria-label="Fechar">
                        <DismissRegular />
                    </button>
                </div>
                <ContactForm
                    initialValues={contact ? { name: contact.name, email: contact.email, cnpj: contact.cnpj, phone: contact.phone } : undefined}
                    submitLabel={isEdit ? "Salvar alterações" : "Salvar cliente"}
                    onSubmit={handleSubmit}
                    onCancel={onClose}
                    submitting={submitting}
                    serverError={error}
                    lockCnpj={isEdit}
                />
            </div>
        </div>,
        document.body
    );
}

export default ClientModal;
