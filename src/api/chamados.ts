// Leads (tabela "chamado" no banco).
//
//   GET    /api/lead       -> lista de leads
//   POST   /api/lead       -> cria lead
//   DELETE /api/lead/:id   -> remove lead (usado ao converter o lead em projeto)
//
// O caminho fica em LEADS_PATH. Se o backend mudar o nome da rota, troque só essa linha.
// ATENÇÃO: o backend precisa ter a rota DELETE /api/lead/:id.
// Presume-se que a chave primária da tabela se chame "id" (padrão do Supabase).

import { request } from "./http";
import { normalizeCnpj } from "../utils/cnpj";

/** Caminho da rota de leads no backend. */
export const LEADS_PATH = "/lead";

/** Valor de "status" de um lead novo (a coluna é NOT NULL). Ajuste se 0 não for o status inicial correto. */
export const STATUS_LEAD_INICIAL = 1;

export type ChamadoApi = {
    id?: number | string;
    titulo: string;
    /** Descrição do lead (coluna "conteudo" no banco). */
    conteudo?: string | null;
    /** CNPJ do cliente (chave estrangeira). A API pode devolvê-lo como número. */
    cnpj_cliente: number | string;
    created_at?: string;
};

export async function fetchChamados(): Promise<ChamadoApi[]> {
    const res = await request(LEADS_PATH);
    const json = await res.json();
    return Array.isArray(json) ? json : (json?.data ?? []);
}

export type NovoChamado = { titulo: string; conteudo: string; cnpj_cliente: string };

export async function createChamado(chamado: NovoChamado) {
    // O CNPJ vai sempre sem pontuação. "status" é NOT NULL no banco.
    await request(LEADS_PATH, {
        method: "POST",
        body: { ...chamado, cnpj_cliente: normalizeCnpj(chamado.cnpj_cliente), status: STATUS_LEAD_INICIAL },
    });
}

export async function deleteChamado(id: number | string) {
    await request(`${LEADS_PATH}/${encodeURIComponent(String(id))}`, { method: "DELETE" });
}
