import { useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { DismissRegular } from "@fluentui/react-icons";
import { createChamado } from "../api/chamados";
import { useContacts } from "../context/ContactsContext";
import { useModalBehavior } from "../hooks/useModalBehavior";
import { formatStoredCnpj } from "../utils/cnpj";
import "../css/Clients.css";

type AddLeadModalProps = {
    onClose: () => void;
    onSaved: (titulo: string) => void;
};

function AddLeadModal({ onClose, onSaved }: AddLeadModalProps) {
    const { contacts, loading } = useContacts();
    const dialogRef = useRef<HTMLDivElement>(null);
    const [titulo, setTitulo] = useState("");
    const [descricao, setDescricao] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [errors, setErrors] = useState<{ titulo?: string; cnpj?: string }>({});
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    useModalBehavior(dialogRef, onClose);

    const sortedContacts = [...contacts].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (submitting) return;
        setServerError(null);

        const newErrors: { titulo?: string; cnpj?: string } = {};
        if (!titulo.trim()) newErrors.titulo = "O título é obrigatório.";
        if (!cnpj) newErrors.cnpj = "Escolha o cliente do lead.";
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        setSubmitting(true);
        try {
            await createChamado({ titulo: titulo.trim(), conteudo: descricao.trim(), cnpj_cliente: cnpj });
            onSaved(titulo.trim());
            onClose();
        } catch (err) {
            setServerError(err instanceof Error ? err.message : "Não foi possível salvar o lead.");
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
            <div className="cl-modal" role="dialog" aria-modal="true" aria-labelledby="add-lead-title" ref={dialogRef}>
                <div className="cl-modal-header">
                    <h3 id="add-lead-title">Adicionar lead</h3>
                    <button type="button" className="cl-icon-btn" onClick={onClose} aria-label="Fechar">
                        <DismissRegular />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="client-form" noValidate>
                    <div className="client-modal-body">
                        {serverError && <div className="client-server-error" role="alert">{serverError}</div>}

                        <div className="mb-3">
                            <label className="client-label" htmlFor="lead-titulo">Título *</label>
                            <input
                                id="lead-titulo"
                                className="form-control client-input"
                                value={titulo}
                                placeholder="Ex.: Novo site institucional"
                                aria-invalid={!!errors.titulo}
                                onChange={e => setTitulo(e.target.value)}
                            />
                            {errors.titulo && <div className="client-error">{errors.titulo}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="client-label" htmlFor="lead-cliente">Cliente *</label>
                            <select
                                id="lead-cliente"
                                className="form-select client-input"
                                value={cnpj}
                                aria-invalid={!!errors.cnpj}
                                onChange={e => setCnpj(e.target.value)}
                            >
                                <option value="">{loading ? "Carregando clientes..." : "Selecione um cliente"}</option>
                                {sortedContacts.map(c => (
                                    <option key={c.cnpj} value={c.cnpj}>
                                        {c.name} — {formatStoredCnpj(c.cnpj)}
                                    </option>
                                ))}
                            </select>
                            {!loading && contacts.length === 0 && (
                                <div className="client-hint">Nenhum cliente cadastrado. Cadastre um cliente antes de criar o lead.</div>
                            )}
                            {errors.cnpj && <div className="client-error">{errors.cnpj}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="client-label" htmlFor="lead-descricao">Descrição</label>
                            <textarea
                                id="lead-descricao"
                                className="form-control client-input"
                                rows={4}
                                value={descricao}
                                placeholder="Detalhes do que o cliente precisa"
                                onChange={e => setDescricao(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="client-modal-footer">
                        <button type="button" className="cl-btn cl-btn-ghost" onClick={onClose} disabled={submitting}>Cancelar</button>
                        <button type="submit" className="cl-btn cl-btn-primary" disabled={submitting}>
                            {submitting ? "Salvando..." : "Salvar lead"}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}

export default AddLeadModal;
