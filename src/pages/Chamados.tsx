import { useCallback, useEffect, useState } from "react";
import { AddRegular, CheckmarkCircleRegular, SearchRegular } from "@fluentui/react-icons";
import AddLeadModal from "../components/AddLeadModal";
import { fetchChamados, type ChamadoApi } from "../api/chamados";
import { useContacts } from "../context/ContactsContext";
import { formatStoredCnpj } from "../utils/cnpj";
import "../css/Clients.css";

const formatDate = (value?: string) => {
    if (!value) return "—";
    const date = new Date(value);
    if (isNaN(date.getTime())) return "—";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

function Chamados() {
    const { getContact } = useContacts();
    const [rows, setRows] = useState<ChamadoApi[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [toast, setToast] = useState<string | null>(null);

    // silent: recarrega em segundo plano, sem trocar a tabela por "Carregando..."
    const load = useCallback(async (silent = false) => {
        if (!silent) {
            setLoading(true);
            setError(null);
        }
        try {
            setRows(await fetchChamados());
        } catch (e) {
            if (!silent) setError(e instanceof Error ? e.message : "Erro ao carregar os dados.");
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const reload = useCallback(() => load(true), [load]);

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(t);
    }, [toast]);

    return (
        <div>
            <div style={{padding:"2rem", paddingTop:"1rem"}}>
                <div>
                    <h3>Lead</h3>
                    <div style={{display:"flex", alignItems:"center", gap:"1rem", flexWrap:"wrap"}}>
                        <div style={{border:"1px solid grey", borderRadius:"0.5rem", padding:"0.25rem", display:"flex", alignItems:"center", width:"30rem"}}>
                            <SearchRegular style={{fontSize:"1.5rem"}}/>
                            <input type="text" placeholder="Pesquisar Lead" style={{border:"none", width:"auto"}}></input>
                        </div>
                        <button type="button" className="cl-btn cl-btn-primary" style={{marginLeft:"auto"}} onClick={() => setShowModal(true)}>
                            <AddRegular /> Adicionar lead
                        </button>
                    </div>
                    <br></br>

                    <h3>Leads recentes</h3>
                    <div style={{display:"flex"}}>
                    <div style={{display:"flex", width:"15rem", cursor:"pointer", marginRight:"0.25rem", padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                        <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Total</p>
                        <p style={{display:"block", marginBottom:"0rem"}}>{rows.length}</p>
                    </div>
                    <div style={{display:"flex", width:"15rem", cursor:"pointer", marginRight:"0.25rem", padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                        <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Não Tratados</p>
                        <p style={{display:"block", marginBottom:"0rem"}}>{rows.length}</p>
                    </div>
                    <div style={{display:"flex", width:"15rem", cursor:"pointer", marginRight:"0.25rem", padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                        <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Em análise</p>
                        <p style={{display:"block", marginBottom:"0rem"}}>0</p>
                    </div>
                    <div style={{display:"flex", width:"15rem", cursor:"pointer", padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                        <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Tratados</p>
                        <p style={{display:"block", marginBottom:"0rem"}}>0</p>
                    </div>
                    </div>

                    {error && (
                        <div className="cl-alert" role="alert" style={{marginTop:"1rem"}}>
                            <span>Não foi possível carregar os dados. {error}</span>
                            <button type="button" className="cl-btn cl-btn-ghost" onClick={() => load()}>
                                Tentar novamente
                            </button>
                        </div>
                    )}
                    {loading && <p style={{marginTop:"1rem"}}>Carregando...</p>}
                    {!loading && !error && rows.length === 0 && <p style={{marginTop:"1rem"}}>Nenhum lead cadastrado ainda.</p>}

                    <table>
                        <tbody>
                            {rows.map((row, i) => (
                                <tr className="chamado_table_row" key={row.id ?? i}>
                                    <td className="chamado_table_cell chamado_table_cell_title" style={{minWidth:"15rem"}}>{row.titulo}</td>
                                    <td className="chamado_table_cell" style={{minWidth:"65rem"}}>{row.descricao}</td>
                                    <td className="chamado_table_cell" style={{minWidth:"13rem"}}>
                                        {getContact(String(row.cnpj_cliente))?.name ?? formatStoredCnpj(row.cnpj_cliente)}
                                    </td>
                                    <td className="chamado_table_cell" style={{minWidth:"6.5rem"}}>{formatDate(row.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <AddLeadModal
                    onClose={() => setShowModal(false)}
                    onSaved={titulo => {
                        setToast(`Lead “${titulo}” adicionado.`);
                        reload();
                    }}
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

export default Chamados;
