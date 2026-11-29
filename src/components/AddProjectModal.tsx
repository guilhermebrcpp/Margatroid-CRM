import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DismissRegular } from "@fluentui/react-icons";
import { fetchChamados, type ChamadoApi } from "../api/chamados";
import { converterLeadEmProjeto, LeadNaoRemovidoError } from "../api/projetos";
import { useContacts } from "../context/ContactsContext";
import { useModalBehavior } from "../hooks/useModalBehavior";
import { formatStoredCnpj } from "../utils/cnpj";
import "../css/Clients.css";

type AddProjectModalProps = {
    onClose: () => void;
    /** Chamado quando o projeto foi criado. leadRemovido=false se o lead não pôde ser apagado de Leads. */
    onConverted: (titulo: string, leadRemovido: boolean) => void;
};

function AddProjectModal({ onClose, onConverted }: AddProjectModalProps) {
    const { getContact } = useContacts();
    const dialogRef = useRef<HTMLDivElement>(null);
    const [leads, setLeads] = useState<ChamadoApi[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [selected, setSelected] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    // Projeto já criado mas lead não removido: impede um segundo clique de duplicar o projeto
    const [partial, setPartial] = useState(false);

    useModalBehavior(dialogRef, onClose);

    useEffect(() => {
        let cancelled = false;
        fetchChamados()
            .then(list => {
                if (!cancelled) setLeads(list);
            })
            .catch(e => {
                if (!cancelled) setLoadError(e instanceof Error ? e.message : "Erro ao carregar os leads.");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const leadsSemId = leads.some(l => l.id === undefined || l.id === null);
    const selectedLead = leads.find(l => String(l.id) === selected);

    async function handleConfirm() {
        if (!selectedLead || submitting || partial) return;
        setServerError(null);
        setSubmitting(true);
        try {
            await converterLeadEmProjeto(selectedLead);
            onConverted(selectedLead.titulo, true);
            onClose();
        } catch (e) {
            if (e instanceof LeadNaoRemovidoError) {
                setPartial(true);
                onConverted(selectedLead.titulo, false);
            }
            setServerError(e instanceof Error ? e.message : "Não foi possível criar o projeto.");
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
            <div className="cl-modal" role="dialog" aria-modal="true" aria-labelledby="add-project-title" ref={dialogRef}>
                <div className="cl-modal-header">
                    <h3 id="add-project-title">Adicionar projeto</h3>
                    <button type="button" className="cl-icon-btn" onClick={onClose} aria-label="Fechar">
                        <DismissRegular />
                    </button>
                </div>
                <div className="client-modal-body">
                    <p>Escolha um lead. Ele será removido de Leads e passará a ser um projeto.</p>

                    {serverError && <div className="client-server-error" role="alert">{serverError}</div>}
                    {loadError && <div className="client-server-error" role="alert">Não foi possível carregar os leads. {loadError}</div>}
                    {leadsSemId && (
                        <div className="client-server-error" role="alert">
                            Os leads devolvidos pela API não têm o campo “id”, necessário para removê-los de Leads.
                        </div>
                    )}

                    {loading && <p style={{ margin: 0 }}>Carregando leads...</p>}
                    {!loading && !loadError && leads.length === 0 && <p style={{ margin: 0 }}>Não há leads para converter em projeto.</p>}

                    <ul className="cl-pick-list" role="radiogroup" aria-label="Leads">
                        {leads.map((l, i) => {
                            const key = l.id !== undefined && l.id !== null ? String(l.id) : `sem-id-${i}`;
                            const cliente = getContact(String(l.cnpj_cliente))?.name ?? formatStoredCnpj(l.cnpj_cliente);
                            return (
                                <li key={key}>
                                    <label className={`cl-pick-item${selected === key ? " is-selected" : ""}`}>
                                        <input
                                            type="radio"
                                            name="lead"
                                            checked={selected === key}
                                            disabled={leadsSemId || partial}
                                            onChange={() => setSelected(key)}
                                        />
                                        <span>
                                            <span className="cl-pick-title">{l.titulo}</span>
                                            <span className="cl-pick-meta">{cliente}</span>
                                            {l.descricao && <span className="cl-pick-desc">{l.descricao}</span>}
                                        </span>
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                </div>
                <div className="client-modal-footer">
                    <button type="button" className="cl-btn cl-btn-ghost" onClick={onClose} disabled={submitting}>
                        {partial ? "Fechar" : "Cancelar"}
                    </button>
                    <button
                        type="button"
                        className="cl-btn cl-btn-primary"
                        onClick={handleConfirm}
                        disabled={!selectedLead || submitting || partial || leadsSemId}
                    >
                        {submitting ? "Movendo..." : "Criar projeto"}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default AddProjectModal;
