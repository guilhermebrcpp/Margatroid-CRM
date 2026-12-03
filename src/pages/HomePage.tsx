import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Doughnut, Line } from "react-chartjs-2";
import DashBoard from "../components/DashBoard";
import pfp from "../assets/pfp.png"
import {Line, Bar, Pie} from "react-chartjs-2";
import "../context/ContactsContext.tsx";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from "chart.js"
import { ContactsProvider, useContacts } from "../context/ContactsContext.tsx";
import { useEffect, useState } from "react";

ChartJS.register(
    CategoryScale, 
    LinearScale, 
    PointElement, 
    LineElement, 
    ArcElement,
} from "chart.js";
import { AppsListRegular, PeopleTeamRegular, SettingsCogMultipleFilled } from "@fluentui/react-icons";
import { useContacts } from "../context/ContactsContext";
import { fetchProjetos, statusProjetoLabel, type ProjetoApi } from "../api/projetos";
import { fetchChamados, type ChamadoApi } from "../api/chamados";
import { formatStoredCnpj } from "../utils/cnpj";
import { formatDate, timestamp } from "../utils/date";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, BarElement, Title, Tooltip, Legend);

// Dados fixos dos gráficos (ainda não vêm do banco)
const statusData = {
    labels: ["Pausado", "Atrasado", "Em andamento", "Concluido"],
    datasets: [
        {
            label: "# de projetos",
            data: [3, 2, 10, 7],
            backgroundColor: ["rgb(255, 207, 86)", "rgb(255, 99, 133)", "rgb(43, 145, 213)", "rgb(86, 255, 111)"],
        },
    ],
};

const clientesPorMesData = {
    labels: ["Julho", "Agosto", "Setembro", "Outubro"],
    datasets: [
        {
            label: "Clientes Novos",
            data: [5, 9, 8, 6],
            backgroundColor: ["rgb(43, 145, 213)"],
            borderColor: "rgb(43, 145, 213)",
        },
    ],
};

const QTD_PROJETOS_RECENTES = 5;

const cardStyle: CSSProperties = {
    display: "flex",
    position: "relative",
    justifyContent: "center",
    border: "1px solid grey",
    borderRadius: "0.5rem",
    padding: "1rem",
    boxShadow: "4px 4px 10px grey",
};

const cardIconStyle: CSSProperties = {
    top: "10px",
    left: "10px",
    position: "absolute",
    fontSize: "2rem",
    textAlign: "left",
    display: "block",
};

/** null = ainda carregando; dentro, null = essa chamada falhou. */
type Dados = { projetos: ProjetoApi[] | null; leads: ChamadoApi[] | null } | null;

function HomePage() {
    const { contacts, loading: carregandoClientes, error: erroClientes, getContact } = useContacts();
    const [dados, setDados] = useState<Dados>(null);

    useEffect(() => {
        let cancelado = false;
        Promise.allSettled([fetchProjetos(), fetchChamados()]).then(([projetos, leads]) => {
            if (cancelado) return;
            setDados({
                projetos: projetos.status === "fulfilled" ? projetos.value : null,
                leads: leads.status === "fulfilled" ? leads.value : null,
            });
        });
        return () => {
            cancelado = true;
        };
    }, []);

    const projetosCount = dados === null ? "…" : dados.projetos ? dados.projetos.length : "—";
    const leadsCount = dados === null ? "…" : dados.leads ? dados.leads.length : "—";
    const clientesCount = carregandoClientes ? "…" : erroClientes ? "—" : contacts.length;

    const recentes = dados?.projetos
        ? [...dados.projetos]
              .sort((a, b) => timestamp(b.data_inicio) - timestamp(a.data_inicio))
              .slice(0, QTD_PROJETOS_RECENTES)
        : [];

    return (
        <div>
            <div style={{ padding: "2rem", paddingTop: "1rem" }}>
                <div style={{ display: "flex", marginBottom: "1rem" }}>
                    <div>
                        <h3>Dashboard</h3>
                        <p>
                            Bem vindo à Dashboard, onde você encontra uma visão geral do seu negócio, com gráficos, métricas
                            e informações essenciais em um só lugar.
                        </p>
                    </div>
                </div>

                <div className="row">
                    <div className="col">
                        <Link to="/projetos" style={{ textDecoration: "none", color: "inherit" }}>
                            <div className="dashboard-card DashboardCardBlue" style={cardStyle}>
                                <SettingsCogMultipleFilled style={cardIconStyle} />
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <h3 style={{ marginBottom: "0rem" }}>{projetosCount}</h3>
                                    <p style={{ marginBottom: "0rem" }}>Projetos</p>
                                </div>
/*
let dataLine = {
  labels: ['Julho', "Agosto", "Setembro", "Outubro"],
  datasets: [
    {
      label: 'Clientes Novos',
      data: [5, 12, 8, 6],
      backgroundColor: [
        'rgb(43, 145, 213)'
      ]
    },
  ],
};*/

async function teste_api(){
    const url = "https://pokeapi.co/api/v2/pokemon/gengar"
    const info = await fetch(url)
    const json = await info.json()
    //alert(json["id"])
    return json["id"]
}

import { ArrowSprintRegular } from '@fluentui/react-icons';

async function return_all_projects_tags(){
    const url = "https://jaga-crm-back.vercel.app/api/projeto"
    const info = await fetch(url)
    const json = await info.json()
    const table_lista = [];
    
    for(let i = 0; i < json.length; i++){
        const url_client = "https://jaga-crm-back.vercel.app/api/cliente/" + json[i]["cnpj_cliente"];
        const info_client = await fetch(url_client)
        const json_client = await info_client.json()
        const client_name = json_client[0]["nome"]
        
        table_lista.push(
            <tr>
                <td>{json[i]["titulo"]}</td>
                <td>{client_name}</td>
                <td>a definir</td>
                <td>a definir</td>
                <td>a definir</td>
            </tr>
        )
    }
    return table_lista;
}

function HomePage(){
    const [dataLine, setDataLine] = useState({
        labels: ['teste', "teste", "teste", "teste"],
        datasets: [
            {
            label: 'Clientes Novos',
            data: [1, 2, 3, 4],
            backgroundColor: [
                'rgb(43, 145, 213)'
            ]
            },
        ],
        });


    const [projects_table, setProjectsTable] = useState<React.ReactNode>(null);

    useEffect(() => {
        async function merda(){
            const url = "https://pokeapi.co/api/v2/pokemon/pikachu"
            const info = await fetch(url)
            const json = await info.json()

            setDataLine({
            labels: ['Julho', "Agosto", "Setembro", "Outubro"],
            datasets: [
                {
                label: 'Clientes Novos',
                data: [json["id"], 12, 8, 6],
                backgroundColor: [
                    'rgb(43, 145, 213)'
                ]
                },
            ],
            })
        }

        merda();
        setProjectsTable(
        return_all_projects_tags()
        );
    }, []);

    const {contacts} = useContacts();
    const frase = contacts[0].name;
    const clients_total_count = contacts.length;
    return(
        <div>
            <ContactsProvider>
                <DashBoard></DashBoard>
                <div style={{overflow:"auto", height:"100vh", padding:"2rem", paddingTop:"1rem"}}>
                    <div style={{display:"flex", marginBottom:"1rem"}}>
                        <div>
                            <h3>Dashboard</h3>
                            <p>Bem vindo à Dashboard, onde você encontra uma visão geral do seu negócio, com gráficos, métricas e informações essenciais em um só lugar.</p>
                        </div>
                        <div style={{marginLeft:"auto", display:"flex"}}>
                            <div style={{display:"flex", alignItems:"center"}}>
                                <img src={pfp} height="65rem"></img>
                                <p style={{margin:"0rem", marginLeft:"0.5rem"}}>Usuario</p>
                            </div>
                        </Link>
                    </div>
                    <div className="col">
                        <Link to="/clientes" style={{ textDecoration: "none", color: "inherit" }}>
                            <div className="dashboard-card DashboardCardRed" style={cardStyle}>
                                <PeopleTeamRegular style={cardIconStyle} />
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <h3 style={{ marginBottom: "0rem" }}>{clientesCount}</h3>
                                    <p style={{ marginBottom: "0rem" }}>Clientes</p>
                                </div>
                            </div>
                        </Link>
                    </div>
                    <div className="col">
                        <Link to="/leads" style={{ textDecoration: "none", color: "inherit" }}>
                            <div className="dashboard-card DashboardCardYellow" style={cardStyle}>
                                <AppsListRegular style={cardIconStyle} />
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <h3 style={{ marginBottom: "0rem" }}>{leadsCount}</h3>
                                    <p style={{ marginBottom: "0rem" }}>Leads em espera</p>
                    <div className="row">
                        <div className="col-8">
                            <div style={{border:"1px solid grey", borderRadius:"0.5rem", padding:"1rem", boxShadow:"4px 4px 10px grey"}}>
                                <h3 style={{textAlign:"left", marginBottom:"1rem"}}>Projetos recentes</h3>
                                <table>
                                    <tr>
                                        <th style={{minWidth:"10rem"}}>Projeto</th>
                                        <th style={{minWidth:"10rem"}}>Cliente</th>
                                        <th style={{minWidth:"10rem"}}>Tipo</th>
                                        <th style={{minWidth:"10rem"}}>Prazo</th>
                                        <th style={{minWidth:"10rem"}}>Status</th>
                                    </tr>
                                    {projects_table}
                                </table>
                            </div>
                        </div>
                        <div className="col-4">
                            <div style={{border: "1px solid grey", borderRadius:"0.5rem", padding:"1rem" , boxShadow:"4px 4px 10px grey"}}>
                                <h3 style={{textAlign:"left"}}>Tipos de Projeto</h3>
                                <div style={{width:"25rem", height:"15rem", margin:"0 auto"}}>
                                    <Pie data={data} options={{maintainAspectRatio: false, plugins: { legend: { position: 'right' }}}}></Pie>
                                </div>
                            </div>
                        </div>
                    </div>
                    <hr></hr>
                    <div className="row">
                        <div className="col" style={{display:"flex", alignItems:"center", justifyContent:"center"}}>
                            <div>
                                <h3 style={{textAlign:"center"}}>Chamados novos por mês</h3>
                                <div style={{width:"30rem", height:"15rem", margin:"0 auto", aspectRatio: 1}}>
                                    <Bar data={dataLine}></Bar>
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>

                <br></br>

                <div className="row">
                    <div className="col" style={{ display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                        <h3 style={{ textAlign: "center" }}>Status dos Projetos</h3>
                        <div style={{ width: "25rem", height: "15rem", margin: "0 auto" }}>
                            <Doughnut data={statusData} options={{ maintainAspectRatio: false, plugins: { legend: { position: "right" } } }} />
                        </div>
                    </div>
                    <div className="col" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div>
                            <h3 style={{ textAlign: "center" }}>Clientes novos por mês</h3>
                            <div style={{ width: "30rem", height: "15rem", margin: "0 auto", aspectRatio: 1 }}>
                                <Line options={undefined} data={clientesPorMesData} />
                            </div>
                        </div>
                    </div>
                    <hr></hr>
                    
                </div>

                <br></br>

                <div className="row">
                    <div className="col">
                        <div style={{ border: "1px solid grey", borderRadius: "0.5rem", padding: "1rem", boxShadow: "4px 4px 10px grey" }}>
                            <h3 style={{ textAlign: "left", marginBottom: "1rem" }}>Projetos recentes</h3>
                            <table style={{ width: "100%" }}>
                                <thead>
                                    <tr>
                                        <th style={{ textAlign: "left" }}>Projeto</th>
                                        <th style={{ textAlign: "left" }}>Cliente</th>
                                        <th style={{ textAlign: "left" }}>Tipo</th>
                                        <th style={{ textAlign: "left" }}>Prazo</th>
                                        <th style={{ textAlign: "left" }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {dados === null && (
                                        <tr>
                                            <td colSpan={5} style={{ paddingTop: "0.5rem" }}>Carregando...</td>
                                        </tr>
                                    )}
                                    {dados && dados.projetos === null && (
                                        <tr>
                                            <td colSpan={5} style={{ paddingTop: "0.5rem" }}>Não foi possível carregar os projetos.</td>
                                        </tr>
                                    )}
                                    {dados?.projetos && dados.projetos.length === 0 && (
                                        <tr>
                                            <td colSpan={5} style={{ paddingTop: "0.5rem" }}>Nenhum projeto cadastrado ainda.</td>
                                        </tr>
                                    )}
                                    {recentes.map((p, i) => (
                                        <tr key={p.id ?? i}>
                                            <td style={{ padding: "0.35rem 0" }}>{p.titulo}</td>
                                            <td>{getContact(String(p.cnpj_cliente))?.name ?? formatStoredCnpj(p.cnpj_cliente)}</td>
                                            <td>{p.tipo || "—"}</td>
                                            <td>{formatDate(p.data_conclusao)}</td>
                                            <td>{statusProjetoLabel(p.status)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HomePage;
