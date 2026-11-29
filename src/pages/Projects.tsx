import { useCallback, useEffect, useState } from "react";
import { AddRegular, CheckmarkCircleRegular, SearchRegular } from "@fluentui/react-icons";
import AddProjectModal from "../components/AddProjectModal";
import { fetchProjetos, type ProjetoApi } from "../api/projetos";
import { useContacts } from "../context/ContactsContext";
<<<<<<< Updated upstream

function Projects() {
    /*
    border: 3px solid rgb(215, 215, 215);
    border-radius: 1rem;
    padding: 1rem;
    */
    return(
        <div>
            <DashBoard></DashBoard>
            <div style={{overflow:"auto", height:"100vh", border:"3px solid black", padding:"2rem", paddingTop:"1rem"}}>
                <div>
                    {/* TODO: CRIAR COMPONENTE PROJETO*/}
                    <div style={{border:"3px solid rgb(215, 215, 215)", borderRadius:"1rem", padding:"1rem", display:"flex", marginBottom:"1.5rem"}}>
                        <div style={{paddingRight:"auto"}}>
                            <h1>CKMT Security Website</h1>
                            <hr></hr>
                            <h5 style={{display:"inline"}}>Descrição: </h5>
                            <p style={{display:"inline"}}>Um fórum para empresas pequenas e médias sobre segurança</p>
                            <div style={{display:"inline", marginLeft:"1rem"}}>
                                <h5 style={{display:"inline"}}>Status: </h5>
                                <p style={{display:"inline", color:"GoldenRod", fontWeight:"700"}}>Pausado</p>
                            </div>
                        </div>
                        {/* Nome da empresa e tag */}
                        <div style={{display:"flex", marginLeft:"auto"}}>
                            <div style={{borderLeft:"1px solid LightGray", marginLeft:"2rem", marginRight:"2rem"}}></div>
                            <div style={{}}>
                                <h1 style={{display:"block"}}>CKMT™</h1>
                                <h5 style={{display:"block", backgroundColor:"#66FF99", textAlign:"center", marginTop:"2.5rem"}}>Website</h5>
                            </div>
                        </div>
                    </div>

                    {/* TODO: CRIAR COMPONENTE PROJETO*/}
                    <div style={{border:"3px solid rgb(215, 215, 215)", borderRadius:"1rem", padding:"1rem", display:"flex", marginBottom:"1.5rem"}}>
                        <div style={{paddingRight:"auto", marginRight:"auto"}}>
                            <h1>Gestão Alpha Solutions</h1>
                            <hr></hr>
                            <h5 style={{display:"inline"}}>Descrição: </h5>
                            <p style={{display:"inline"}}>Sistema de gerenciamento de estoque</p>
                            <div style={{display:"inline", marginLeft:"1rem"}}>
                                <h5 style={{display:"inline"}}>Status: </h5>
                                <p style={{display:"inline", color:"green", fontWeight:"700"}}>Em andamento</p>
                            </div>
                        </div>
                        {/* Nome da empresa e tag */}
                        <div style={{display:"flex", marginLeft:"auto"}}>
                            <div style={{borderLeft:"1px solid LightGray", marginLeft:"2rem", marginRight:"2rem"}}></div>
                            <div>
                                <h1 style={{display:"block"}}>Alpha Solutions</h1>
                                <h5 style={{display:"block", backgroundColor:"orange", textAlign:"center", marginTop:"2.5rem"}}>Sistema Gestão</h5>
                            </div>
                        </div>
                    </div>

                    

=======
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

function Projects() {
    const { getContact } = useContacts();
    const [rows, setRows] = useState<ProjetoApi[]>([]);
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
            setRows(await fetchProjetos());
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
                    <h3>Projetos</h3>
                    <div style={{display:"flex", alignItems:"center", gap:"1rem", flexWrap:"wrap"}}>
                        <div style={{border:"1px solid grey", borderRadius:"0.5rem", padding:"0.25rem", display:"flex", alignItems:"center", width:"30rem"}}>
                            <SearchRegular style={{fontSize:"1.5rem"}}/>
                            <input type="text" placeholder="Pesquisar projetos" style={{border:"none", width:"auto"}}></input>
                        </div>
                        <button type="button" className="cl-btn cl-btn-primary" style={{marginLeft:"auto"}} onClick={() => setShowModal(true)}>
                            <AddRegular /> Adicionar projeto
                        </button>
                    </div>
                    <br></br>

                    <h3>Projetos recentes</h3>
                    <div style={{display:"flex"}}>
                    <div style={{display:"flex", width:"15rem", cursor:"pointer", marginRight:"0.25rem", padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                        <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Total</p>
                        <p style={{display:"block", marginBottom:"0rem"}}>{rows.length}</p>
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
                    {!loading && !error && rows.length === 0 && <p style={{marginTop:"1rem"}}>Nenhum projeto cadastrado ainda.</p>}

                    <table>
                        <tbody>
                            {rows.map((row, i) => (
                                <tr className="chamado_table_row" key={row.id ?? i}>
                                    <td className="chamado_table_cell chamado_table_cell_title" style={{minWidth:"15rem"}}>{row.titulo}</td>
                                    <td className="chamado_table_cell" style={{minWidth:"65rem"}}>{row.descricao}</td>
                                    <td className="chamado_table_cell" style={{minWidth:"13rem"}}>
                                        {getContact(String(row.cnpj_cliente))?.name ?? formatStoredCnpj(row.cnpj_cliente)}
                                    </td>
                                    <td className="chamado_table_cell" style={{minWidth:"6.5rem"}}>{formatDate(row.data_inicio)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
>>>>>>> Stashed changes
                </div>
            </div>

            {showModal && (
                <AddProjectModal
                    onClose={() => setShowModal(false)}
                    onConverted={(titulo, leadRemovido) => {
                        // Recarrega sempre: o projeto já existe, mesmo que o lead não tenha saído de Leads
                        reload();
                        if (leadRemovido) setToast(`“${titulo}” foi movido de Leads para Projetos.`);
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

export default Projects;
