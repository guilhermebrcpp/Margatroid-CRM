import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { DismissRegular, EditRegular } from "@fluentui/react-icons";
import { agenteLabel, fetchAgentes, type AgenteApi } from "../api/agentes";
import { statusProjetoLabel, updateProjeto, type ProjetoApi } from "../api/projetos";
import { useContacts } from "../context/ContactsContext";
import { useModalBehavior } from "../hooks/useModalBehavior";
import { formatStoredCnpj } from "../utils/cnpj";
import { formatDate, toDateInput } from "../utils/date";
import "../css/Clients.css";

type ProjectDetailModalProps = {
    projeto: ProjetoApi;
    onClose: () => void;
    /** Chamado após salvar; a lista recarrega e o pop-up recebe os dados novos. */
    onSaved: (titulo: string) => void;
};

type ProjetoForm = {
    titulo: string;
    descricao: string;
    tipo: string;
    data_conclusao: string;
};

const formFrom = (p: ProjetoApi): ProjetoForm => ({
    titulo: p.titulo ?? "",
    descricao: p.descricao ?? "",
    tipo: p.tipo ?? "",
    data_conclusao: toDateInput(p.data_conclusao),
});

/** Detalhe de um projeto em pop-up maior. Mostra tudo e permite editar título, descrição, tipo e prazo. */
function ProjectDetailModal({ projeto, onClose, onSaved }: ProjectDetailModalProps) {
    const { getContact } = useContacts();
    const dialogRef = useRef<HTMLDivElement>(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState<ProjetoForm>(() => formFrom(projeto));
    const [tituloErro, setTituloErro] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const [agentes, setAgentes] = useState<AgenteApi[]>([]);

    useModalBehavior(dialogRef, onClose);

    useEffect(() => {
        fetchAgentes()
            .then(setAgentes)
            .catch(() => setAgentes([]));
    }, []);

    const cliente = getContact(String(projeto.cnpj_cliente))?.name ?? formatStoredCnpj(projeto.cnpj_cliente);
    const agente = agentes.find(a => String(a.id) === String(projeto.id_agente));
    const agenteTexto =
        projeto.id_agente === undefined || projeto.id_agente === null
            ? "—"
            : agente
              ? agenteLabel(agente)
              : `Agente ${projeto.id_agente}`;

    function startEdit() {
        setForm(formFrom(projeto));
        setTituloErro(null);
        setServerError(null);
        setEditing(true);
    }

    async function handleSave(e: FormEvent) {
        e.preventDefault();
        if (submitting) return;
        setServerError(null);
        if (!form.titulo.trim()) {
            setTituloErro("O título é obrigatório.");
            return;
        }
        setTituloErro(null);
        setSubmitting(true);
        try {
            const titulo = form.titulo.trim();
            await updateProjeto({
                ...projeto,
                titulo,
                descricao: form.descricao.trim(),
                tipo: form.tipo.trim() || null,
                data_conclusao: form.data_conclusao || null,
            });
            onSaved(titulo);
            setEditing(false);
        } catch (err) {
            setServerError(err instanceof Error ? err.message : "Não foi possível salvar o projeto.");
        } finally {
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
            <div className="cl-modal cl-modal-lg" role="dialog" aria-modal="true" aria-labelledby="project-detail-title" ref={dialogRef}>
                <div className="cl-modal-header">
                    <h3 id="project-detail-title">{editing ? "Editar projeto" : projeto.titulo}</h3>
                    <button type="button" className="cl-icon-btn" onClick={onClose} aria-label="Fechar">
                        <DismissRegular />
                    </button>
                </div>

                {editing ? (
                    <form className="client-form" onSubmit={handleSave} noValidate>
                        <div className="client-modal-body">
                            {serverError && <div className="client-server-error" role="alert">{serverError}</div>}

                            <div className="mb-3">
                                <label className="client-label" htmlFor="pd-titulo">Título *</label>
                                <input
                                    id="pd-titulo"
                                    type="text"
                                    className="form-control client-input"
                                    aria-invalid={tituloErro ? "true" : undefined}
                                    value={form.titulo}
                                    disabled={submitting}
                                    onChange={e => setForm({ ...form, titulo: e.target.value })}
                                />
                                {tituloErro && <div className="client-error">{tituloErro}</div>}
                            </div>

                            <div className="mb-3">
                                <label className="client-label" htmlFor="pd-descricao">Descrição</label>
                                <textarea
                                    id="pd-descricao"
                                    rows={5}
                                    className="form-control client-input"
                                    value={form.descricao}
                                    disabled={submitting}
                                    onChange={e => setForm({ ...form, descricao: e.target.value })}
                                />
                            </div>

                            <div className="pd-grid">
                                <div>
                                    <label className="client-label" htmlFor="pd-tipo">Tipo</label>
                                    <input
                                        id="pd-tipo"
                                        type="text"
                                        className="form-control client-input"
                                        value={form.tipo}
                                        disabled={submitting}
                                        onChange={e => setForm({ ...form, tipo: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="client-label" htmlFor="pd-prazo">Prazo (data de conclusão)</label>
                                    <input
                                        id="pd-prazo"
                                        type="date"
                                        className="form-control client-input"
                                        value={form.data_conclusao}
                                        disabled={submitting}
                                        onChange={e => setForm({ ...form, data_conclusao: e.target.value })}
                                    />
                                </div>
                            </div>
                            <p className="client-hint">Cliente, agente e status não podem ser alterados por aqui.</p>
                        </div>
                        <div className="client-modal-footer">
                            <button type="button" className="cl-btn cl-btn-ghost" onClick={() => setEditing(false)} disabled={submitting}>
                                Cancelar
                            </button>
                            <button type="submit" className="cl-btn cl-btn-primary" disabled={submitting}>
                                {submitting ? "Salvando..." : "Salvar alterações"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        <div className="client-modal-body">
                            <div className="pd-grid">
                                <div>
                                    <span className="pd-label">Cliente</span>
                                    <p className="pd-value">{cliente}</p>
                                </div>
                                <div>
                                    <span className="pd-label">Agente responsável</span>
                                    <p className="pd-value">{agenteTexto}</p>
                                </div>
                                <div>
                                    <span className="pd-label">Tipo</span>
                                    <p className="pd-value">{projeto.tipo || "—"}</p>
                                </div>
                                <div>
                                    <span className="pd-label">Status</span>
                                    <p className="pd-value">{statusProjetoLabel(projeto.status)}</p>
                                </div>
                                <div>
                                    <span className="pd-label">Data de início</span>
                                    <p className="pd-value">{formatDate(projeto.data_inicio)}</p>
                                </div>
                                <div>
                                    <span className="pd-label">Prazo (data de conclusão)</span>
                                    <p className="pd-value">{formatDate(projeto.data_conclusao)}</p>
                                </div>
                                <div className="pd-full">
                                    <span className="pd-label">Descrição</span>
                                    <p className="pd-text">{projeto.descricao || "Sem descrição."}</p>
                                </div>
                            </div>
                        </div>
                        <div className="client-modal-footer">
                            <button type="button" className="cl-btn cl-btn-ghost" onClick={onClose}>
                                Fechar
                            </button>
                            <button type="button" className="cl-btn cl-btn-primary" onClick={startEdit}>
                                <EditRegular /> Editar
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>,
        document.body
    );
}

export default ProjectDetailModal;
