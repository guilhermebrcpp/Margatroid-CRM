import {Line, Bar, Pie, Doughnut} from "react-chartjs-2";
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
import { useContacts } from "../context/ContactsContext.tsx";
import { useEffect, useState } from "react";

ChartJS.register(
    CategoryScale, 
    LinearScale, 
    PointElement, 
    LineElement, 
    ArcElement,
    BarElement,
    Title, 
    Tooltip, 
    Legend
);

const data = {
  labels: ['Pausado', 'Atrasado', 'Em andamento', 'Concluido'],
  datasets: [
    {
      label: '# de projetos',
      data: [3, 2, 10, 7],
      backgroundColor: [
        'rgb(255, 207, 86)',
        'rgb(255, 99, 133)',
        'rgb(43, 145, 213)',
        'rgb(86, 255, 111)',
      ]
    },
  ],
};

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

import { AppsListRegular, ArrowSprintRegular, PeopleTeamRegular, SettingsCogMultipleFilled } from '@fluentui/react-icons';
import { Link } from "react-router-dom";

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
            ],
            borderColor: 'rgb(43, 145, 213)'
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
                data: [5, 9, 8, 6],
                backgroundColor: [
                    'rgb(43, 145, 213)'
                ],
                borderColor: 'rgb(43, 145, 213)'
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
    const frase = contacts[0]?.name;
    const clients_total_count = contacts.length;
    return(
        <div>
            <>
                <div style={{padding:"2rem", paddingTop:"1rem"}}>
                    <div style={{display:"flex", marginBottom:"1rem"}}>
                        <div>
                            <h3>Dashboard</h3>
                            <p>Bem vindo à Dashboard, onde você encontra uma visão geral do seu negócio, com gráficos, métricas e informações essenciais em um só lugar.</p>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col">
                            <Link to={"/projetos"} style={{textDecoration: "none", color: "inherit"}}>
                                <div className="dashboard-card DashboardCardBlue" style={{display: "flex", position:"relative", justifyContent:"center", border: "1px solid grey", borderRadius:"0.5rem", padding:"1rem" , boxShadow:"4px 4px 10px grey"}}>
                                    <SettingsCogMultipleFilled style={{top:"10px", left:"10px", position:"absolute", fontSize:"2rem", textAlign:"left", display:"block"}}/>
                                    <div style={{display: "flex", flexDirection:"column", alignItems:"center"}}>
                                        <h3 style={{marginBottom:"0rem"}}>52</h3>
                                        <p style={{marginBottom:"0rem"}}>Projetos</p>
                                    </div>
                                </div>
                            </Link>
                        </div>
                        <div className="col">
                            <Link to={"/clientes"} style={{textDecoration: "none", color: "inherit"}}>
                                <div className="dashboard-card DashboardCardRed" style={{display: "flex", position:"relative", justifyContent:"center", border: "1px solid grey", borderRadius:"0.5rem", padding:"1rem" , boxShadow:"4px 4px 10px grey"}}>
                                    <PeopleTeamRegular style={{top:"10px", left:"10px", position:"absolute", fontSize:"2rem", textAlign:"left", display:"block"}}/>
                                    <div style={{display: "flex", flexDirection:"column", alignItems:"center"}}>
                                        <h3 style={{marginBottom:"0rem"}}>22</h3>
                                        <p style={{marginBottom:"0rem"}}>Clientes</p>
                                    </div>
                                </div>
                            </Link>
                        </div>
                        <div className="col">
                            <Link to={"/chamados"} style={{textDecoration: "none", color: "inherit"}}>
                                <div className="dashboard-card DashboardCardYellow" style={{display: "flex", position:"relative", justifyContent:"center", border: "1px solid grey", borderRadius:"0.5rem", padding:"1rem" , boxShadow:"4px 4px 10px grey"}}>
                                    <AppsListRegular style={{top:"10px", left:"10px", position:"absolute", fontSize:"2rem", textAlign:"left", display:"block"}}/>
                                    <div style={{display: "flex", flexDirection:"column", alignItems:"center"}}>
                                        <h3 style={{marginBottom:"0rem"}}>183</h3>
                                        <p style={{marginBottom:"0rem"}}>Leads em espera</p>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    </div>
                    
                    <br></br>
                    
                    <div className="row">
                        <div className="col" style={{display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column"}}>
                            <h3 style={{textAlign:"center"}}>Status dos Projetos</h3>
                            <div style={{width:"25rem", height:"15rem", margin:"0 auto"}}>
                                <Doughnut data={data} options={{maintainAspectRatio: false, plugins: { legend: { position: 'right' }}}}></Doughnut>
                            </div>
                        </div>
                        <div className="col" style={{display:"flex", alignItems:"center", justifyContent:"center"}}>
                            <div>
                                <h3 style={{textAlign:"center"}}>Clientes novos por mês</h3>
                                <div style={{width:"30rem", height:"15rem", margin:"0 auto", aspectRatio: 1}}>
                                    <Line options={undefined} data={dataLine}/>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <br></br>

                    <div className="row">
                        <div className="col">
                            <div style={{border:"1px solid grey", borderRadius:"0.5rem", padding:"1rem", boxShadow:"4px 4px 10px grey"}}>
                                <h3 style={{textAlign:"left", marginBottom:"1rem"}}>Projetos recentes</h3>
                                <table style={{width:"100%"}}>
                                    <tr>
                                        <th style={{}}>Projeto</th>
                                        <th style={{}}>Cliente</th>
                                        <th style={{}}>Tipo</th>
                                        <th style={{}}>Prazo</th>
                                        <th style={{}}>Status</th>
                                    </tr>
                                    {projects_table}
                                </table>
                            </div>
                        </div>
                    </div>
                    
                </div>
            </>
        </div>
    );
}

export default HomePage;