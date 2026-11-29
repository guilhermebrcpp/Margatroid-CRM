// Leads (tabela "chamado" no banco).
//
//   GET    /api/chamado       -> lista de leads
//   POST   /api/chamado       -> cria lead
//   DELETE /api/chamado/:id   -> remove lead (usado ao converter o lead em projeto)
//
// ATENÇÃO: o backend precisa ter a rota DELETE /api/chamado/:id. Ela não existia na versão
// do backend que está no histórico do git (só havia GET e POST).
// Presume-se que a chave primária da tabela se chame "id" (padrão do Supabase).

import { request } from "./http";
import { normalizeCnpj } from "../utils/cnpj";

export type ChamadoApi = {
    id?: number | string;
    titulo: string;
    descricao?: string | null;
    /** CNPJ do cliente (chave estrangeira). A API pode devolvê-lo como número. */
    cnpj_cliente: number | string;
    created_at?: string;
};

export async function fetchChamados(): Promise<ChamadoApi[]> {
    const res = await request("/chamado");
    const json = await res.json();
    return Array.isArray(json) ? json : (json?.data ?? []);
}

export type NovoChamado = { titulo: string; descricao: string; cnpj_cliente: string };

export async function createChamado(chamado: NovoChamado) {
    // O CNPJ vai sempre sem pontuação
    await request("/chamado", { method: "POST", body: { ...chamado, cnpj_cliente: normalizeCnpj(chamado.cnpj_cliente) } });
}

export async function deleteChamado(id: number | string) {
    await request(`/chamado/${encodeURIComponent(String(id))}`, { method: "DELETE" });
}
