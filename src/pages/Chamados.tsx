import { useCallback, useEffect, useMemo, useState } from "react";
import { AddRegular, CheckmarkCircleRegular, SearchRegular } from "@fluentui/react-icons";
import AddLeadModal from "../components/AddLeadModal";
import { fetchChamados, type ChamadoApi } from "../api/chamados";
import { useContacts } from "../context/ContactsContext";
import { formatStoredCnpj, normalizeCnpj, onlyDigits } from "../utils/cnpj";
import { normalizeText } from "../utils/search";
import "../css/Clients.css";

const formatDate = (value?: string) => {
    if (!value) return "—";
    const date = new Date(value);
    if (isNaN(date.getTime())) return "—";
import { useEffect, useState } from "react";
import { SearchRegular } from "@fluentui/react-icons";

const formatDate = (date: Date) => {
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
    const [query, setQuery] = useState("");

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

    // Pesquisa por título, descrição, cliente, CNPJ (com ou sem pontuação)
    const filtered = useMemo(() => {
        const q = normalizeText(query.trim());
        const qDigits = onlyDigits(query);
        if (!q) return rows;
        return rows.filter(row => {
            const cliente = getContact(String(row.cnpj_cliente))?.name ?? "";
            const texto = normalizeText([row.titulo, row.conteudo, cliente, formatStoredCnpj(row.cnpj_cliente)].filter(Boolean).join(" "));
            return texto.includes(q) || (qDigits.length > 0 && normalizeCnpj(row.cnpj_cliente).includes(qDigits));
        });
    }, [rows, query, getContact]);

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
                            <input type="text" placeholder="Pesquisar Lead" value={query} onChange={e => setQuery(e.target.value)} style={{border:"none", outline:"none", width:"auto"}}></input>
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
                    {/*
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
                    */}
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
                    {!loading && !error && rows.length > 0 && filtered.length === 0 && <p style={{marginTop:"1rem"}}>Nenhum resultado para “{query.trim()}”.</p>}

                    <table style={{width:"100%"}}>
                        <tbody>
                            {filtered.map((row, i) => (
                                <tr className="chamado_table_row" key={row.id ?? i}>
                                    <td className="chamado_table_cell chamado_table_cell_title" style={{width:"13%"}}>{row.titulo}</td>
                                    <td className="chamado_table_cell" style={{width:"55%"}}>{row.conteudo}</td>
                                    <td className="chamado_table_cell" style={{width:"7%"}}>
                                        {getContact(String(row.cnpj_cliente))?.name ?? formatStoredCnpj(row.cnpj_cliente)}
                                    </td>
                                    <td className="chamado_table_cell" style={{width:"5%"}}>{formatDate(row.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>

async function return_all_chamados_tags(chamados_json: any){
    //const url = "https://jaga-crm-back.vercel.app/api/chamado"
    //const info = await fetch(url)
    //const json = await info.json()
    const table_lista = [];

    for(let i = 0; i < chamados_json.length; i++){
        const url_client = "https://jaga-crm-back.vercel.app/api/cliente/" + chamados_json[i]["cnpj_cliente"];
        const info_client = await fetch(url_client)
        const json_client = await info_client.json()
        const client_name = json_client[0]["nome"]
        
        table_lista.push(
            <tr className="chamado_table_row">
                <td className="chamado_table_cell chamado_table_cell_title" style={{minWidth:"15rem"}}>{chamados_json[i]["titulo"]}</td>
                <td className="chamado_table_cell" style={{minWidth:"65rem"}}>{chamados_json[i]["descricao"]}</td>
                <td className="chamado_table_cell" style={{minWidth:"13rem"}}>{client_name}</td>
                <td className="chamado_table_cell" style={{minWidth:"6.5rem"}}>{formatDate(new Date(chamados_json[0]["created_at"]))}</td>
            </tr>
        )
    }
    return table_lista;
}

async function return_chamados_json(){
    const url = "https://jaga-crm-back.vercel.app/api/chamado"
    const info = await fetch(url)
    const json = await info.json()

    return json;
}

function Chamados() {
    const [chamados_table, setChamadosTable] = useState<React.ReactNode>(null);
    const [chamados_json, setChamadosJson] = useState<any[]>([]);
    
    useEffect(() => {
        async function fetch_chamados_data(){
            const url = "https://jaga-crm-back.vercel.app/api/chamado";
            const info = await fetch(url);
            const json = await info.json();
            
            setChamadosJson(await return_chamados_json());
            
            setChamadosTable(return_all_chamados_tags(json));
        }
        fetch_chamados_data();
    }, []);

    return(
        <div>
            <DashBoard></DashBoard>
            <div style={{overflow:"auto", height:"100vh", padding:"2rem", paddingTop:"1rem"}}>
                <div>
                    <h3>Lead</h3>
                    <div style={{border:"1px solid grey", borderRadius:"0.5rem", padding:"0.25rem", display:"flex", alignItems:"center", width:"30rem"}}>
                        <SearchRegular style={{fontSize:"1.5rem"}}/>
                        <input type="text" placeholder="Pesquisar Lead" style={{border:"none", width:"auto"}}></input>
                    </div>
                    <br></br>
                    
                    <h3>Leads recentes</h3>
                    <div style={{display:"flex"}}>
                        <div style={{display:"block"}}>
                            <div style={{display:"flex", width:"15rem", cursor:"pointer", marginRight:"0.25rem", padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                                <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Total</p>
                                <p style={{display:"block", marginBottom:"0rem"}}>{chamados_json.length}</p>
                            </div>
                        </div>
                        <div style={{display:"block"}}>
                            <div style={{display:"flex", width:"15rem", cursor:"pointer", marginRight:"0.25rem", padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                                <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Não Tratados</p>
                                <p style={{display:"block", marginBottom:"0rem"}}>{chamados_json.length}</p>
                            </div>
                        </div>
                        <div style={{display:"block"}}>
                            <div style={{display:"flex", width:"15rem", cursor:"pointer", marginRight:"0.25rem", padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                                <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Em análise</p>
                                <p style={{display:"block", marginBottom:"0rem"}}>0</p>
                            </div>
                        </div>
                        <div style={{display:"block"}}>
                            <div style={{display:"flex", width:"15rem", cursor:"pointer",  padding:"0.5rem 0.75rem 0.5rem 0.75rem", border:"1px solid grey", borderRadius:"0.5rem 0.5rem 0rem 0rem", alignContent:"center", alignItems:"center"}}>
                                <p style={{display:"block", textAlign:"left", marginBottom:"0rem", marginRight:"1rem", fontWeight:"600"}}>Tratados</p>
                                <p style={{display:"block", marginBottom:"0rem"}}>0</p>
                            </div>
                        </div>
                        {/*<button style={{marginLeft:"auto"}}>
                            +
                        </button>*/}
                    </div>
                    <table>
                        <tr>
                            {/*
                            <th style={{minWidth:"25rem", borderRadius:"0rem"}} className="chamados_table_header">Nome</th>
                            <th style={{minWidth:"50rem", borderTopRightRadius:"0rem", borderTopLeftRadius:"0rem"}} className="chamados_table_header">Descricao</th>
                            <th style={{minWidth:"15rem", borderTopRightRadius:"0rem", borderTopLeftRadius:"0rem"}} className="chamados_table_header">Cliente</th>
                            <th style={{minWidth:"10rem", borderTopLeftRadius:"0rem"}} className="chamados_table_header">Criado em</th>
                            */}
                            </tr>
                        {chamados_table}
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
