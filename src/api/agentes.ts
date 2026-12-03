// Agentes (tabela "agente"). Todo projeto precisa de um agente responsável (id_agente é NOT NULL).
//
//   GET /api/agente   -> lista de agentes

import { request } from "./http";

export type AgenteApi = {
    id: number | string;
    nome?: string | null;
    name?: string | null;
    email?: string | null;
};

export async function fetchAgentes(): Promise<AgenteApi[]> {
    const res = await request("/agente");
    const json = await res.json();
    return Array.isArray(json) ? json : (json?.data ?? []);
}

/** Texto exibido no seletor. Se a tabela usar outra coluna de nome, inclua-a aqui. */
export const agenteLabel = (a: AgenteApi) => String(a.nome ?? a.name ?? a.email ?? `Agente ${a.id}`);
