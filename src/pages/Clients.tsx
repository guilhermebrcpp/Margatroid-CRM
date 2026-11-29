import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    AddRegular,
    BuildingRegular,
    CheckmarkCircleRegular,
    EditRegular,
    MailRegular,
    PeopleRegular,
    PhoneRegular,
    SearchRegular,
} from "@fluentui/react-icons";
import ClientModal from "../components/ClientModal";
import { useContacts } from "../context/ContactsContext";
import { formatStoredCnpj, onlyDigits } from "../utils/cnpj";
import "../css/Clients.css";

// Remove acentos e ignora maiúsculas/minúsculas na busca
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Clients() {
    const { contacts, loading, error, reload, getContact } = useContacts();
    const { cnpj } = useParams();
    const navigate = useNavigate();
    const [query, setQuery] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [toast, setToast] = useState<string | null>(null);

    // A edição é controlada pela rota /clientes/:cnpj/editar (o CNPJ é a chave primária): o pop-up abre por cima da lista.
    const editing = cnpj ? getContact(cnpj) : undefined;

    const closeModal = useCallback(() => {
        setShowModal(false);
        if (cnpj) navigate("/clientes");
    }, [cnpj, navigate]);

    // Se o CNPJ da rota não existir (depois de carregar a lista), volta para a lista
    useEffect(() => {
        if (cnpj && !loading && !getContact(cnpj)) navigate("/clientes", { replace: true });
    }, [cnpj, loading, getContact, navigate]);

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(t);
    }, [toast]);

    const filtered = useMemo(() => {
        const q = normalize(query.trim());
        const qDigits = onlyDigits(query);
        if (!q) return contacts;
        return contacts.filter(c =>
            normalize([c.name, c.email, formatStoredCnpj(c.cnpj), c.phone].join(" ")).includes(q) ||
            (qDigits.length > 0 && [c.cnpj, c.phone].some(v => onlyDigits(v).includes(qDigits)))
        );
    }, [contacts, query]);

    const total = contacts.length;

    return (
        <div>
<<<<<<< Updated upstream
            <DashBoard></DashBoard>
            <div style={{overflow:"auto", height:"100vh", border:"3px solid black", padding:"2rem"}}>
                <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.5rem"}}>
                    <h1 style={{margin:0}}>Clientes</h1>
                    <Link to="/clientes/novo" className="jaga-btn">+ Adicionar cliente</Link>
=======
            <div className="cl-page">
                <div style={{ marginBottom: "1rem" }}>
                    <h3>Clientes</h3>
                    <p>Gerencie os clientes cadastrados e mantenha os contatos sempre à mão.</p>
>>>>>>> Stashed changes
                </div>

                <div className="cl-toolbar">
                    <label className="cl-search">
                        <SearchRegular />
                        <input
                            type="search"
                            placeholder="Pesquisar por nome, e-mail, telefone ou CNPJ"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                        />
                    </label>
                    {!loading && !error && (
                        <span className="cl-count">
                            {query.trim() ? `${filtered.length} de ${total}` : total} {total === 1 ? "cliente" : "clientes"}
                        </span>
                    )}
                    <button type="button" className="cl-btn cl-btn-primary" onClick={() => setShowModal(true)}>
                        <AddRegular /> Adicionar cliente
                    </button>
                </div>

                {error && (
                    <div className="cl-alert" role="alert">
                        <span>Não foi possível carregar os clientes. {error}</span>
                        <button type="button" className="cl-btn cl-btn-ghost" onClick={() => reload()}>
                            Tentar novamente
                        </button>
                    </div>
                )}

                {loading && (
                    <div className="cl-empty">
                        <p style={{ margin: 0 }}>Carregando clientes...</p>
                    </div>
                )}

                {!loading && !error && total === 0 && (
                    <div className="cl-empty">
                        <PeopleRegular />
                        <h3>Nenhum cliente cadastrado ainda</h3>
                        <p>Cadastre o primeiro cliente para começar.</p>
                        <button type="button" className="cl-btn cl-btn-primary" onClick={() => setShowModal(true)}>
                            <AddRegular /> Adicionar cliente
                        </button>
                    </div>
                )}

                {total > 0 && filtered.length === 0 && (
                    <div className="cl-empty">
                        <SearchRegular />
                        <h3>Nenhum resultado</h3>
                        <p>Não encontramos clientes para “{query.trim()}”.</p>
                    </div>
                )}

                <div className="row g-3">
                    {filtered.map(c => (
                        <div className="col-12 col-lg-6 col-xl-4" key={c.cnpj}>
                            <article className="cl-card">
                                <h3 title={c.name}>{c.name}</h3>

                                <ul className="cl-info">
                                    <li title="CNPJ"><BuildingRegular /><span>{formatStoredCnpj(c.cnpj)}</span></li>
                                    {c.email && <li><MailRegular /><span>{c.email}</span></li>}
                                    {c.phone && <li title="Telefone"><PhoneRegular /><span>{c.phone}</span></li>}
                                </ul>

                                <div className="cl-card-footer">
                                    <Link to={`/clientes/${c.cnpj}/editar`} className="cl-btn cl-btn-ghost">
                                        <EditRegular /> Editar
                                    </Link>
                                </div>
                            </article>
                        </div>
                    ))}
                </div>
            </div>

            {(showModal || editing) && (
                <ClientModal
                    contact={editing}
                    onClose={closeModal}
                    onSaved={(name, isEdit) =>
                        setToast(isEdit ? `${name} foi atualizado.` : `${name} foi adicionado aos clientes.`)
                    }
                />
            )}

            {toast && (
                <div className="cl-toast" role="status">
                    <CheckmarkCircleRegular /> {toast}
                </div>
            )}
        </div>
    );
}

export default Clients;
