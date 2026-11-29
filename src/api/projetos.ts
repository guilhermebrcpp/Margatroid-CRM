// Projetos.
//
//   GET  /api/projeto   -> lista de projetos
//   POST /api/projeto   -> cria projeto

import { request } from "./http";
import { deleteChamado, type ChamadoApi } from "./chamados";
import { normalizeCnpj } from "../utils/cnpj";

/** Colunas da tabela "projeto" (conforme devolvidas por GET /api/projeto). */
export type ProjetoApi = {
    id?: number | string;
    titulo: string;
    descricao?: string | null;
    cnpj_cliente: number | string;
    id_agente?: number | null;
    tipo?: string | null;
    /** Numérico. A coluna é NOT NULL, por isso todo projeto novo precisa de um valor. */
    status?: number;
    /** Preenchida pelo próprio banco ao inserir. */
    data_inicio?: string;
    data_conclusao?: string | null;
};

/**
 * id_agente é NOT NULL e único em "projeto", então cada projeto recebe um inteiro aleatório
 * (até 2.000.000.000, dentro do limite de um int do Postgres).
 * Se id_agente for chave estrangeira de agente.id, o banco recusará números sem agente correspondente.
 */
export function gerarIdAgenteAleatorio(): number {
    const [n] = crypto.getRandomValues(new Uint32Array(1));
    return (n % 2_000_000_000) + 1;
}

/** Valor de "status" de um projeto recém-criado (a coluna não aceita null). Ajuste se 0 não for "novo". */
export const STATUS_PROJETO_INICIAL = 0;

export async function fetchProjetos(): Promise<ProjetoApi[]> {
    const res = await request("/projeto");
    const json = await res.json();
    return Array.isArray(json) ? json : (json?.data ?? []);
}

export async function createProjeto(projeto: {
    titulo: string;
    descricao: string;
    cnpj_cliente: number | string;
    /** NOT NULL e único no banco. */
    id_agente: number;
}) {
    await request("/projeto", {
        method: "POST",
        body: {
            ...projeto,
            // O CNPJ vai sempre sem pontuação
            cnpj_cliente: normalizeCnpj(projeto.cnpj_cliente),
            // "status" é NOT NULL no banco
            status: STATUS_PROJETO_INICIAL,
            id_agente: projeto.id_agente,
        },
    });
}

/** O projeto foi criado, mas o lead de origem não pôde ser removido. */
export class LeadNaoRemovidoError extends Error {}

/**
 * Move um lead para projetos: cria o projeto com os dados do lead e depois remove o lead.
 * A ordem é essa de propósito: se algo falhar no meio, nunca se perde o lead.
 * Campos copiados do lead: titulo, descricao, cnpj_cliente. O status inicial é definido em createProjeto
 * e o id_agente é um número aleatório (ver gerarIdAgenteAleatorio).
 */
export async function converterLeadEmProjeto(lead: ChamadoApi) {
    if (lead.id === undefined || lead.id === null) {
        throw new Error('O lead não tem o campo "id", necessário para removê-lo de Leads.');
    }
    await createProjeto({
        titulo: lead.titulo,
        descricao: lead.descricao ?? "",
        cnpj_cliente: lead.cnpj_cliente,
        id_agente: gerarIdAgenteAleatorio(),
    });
    try {
        await deleteChamado(lead.id);
    } catch (e) {
        const motivo = e instanceof Error ? e.message : "erro desconhecido";
        throw new LeadNaoRemovidoError(
            `O projeto foi criado, mas o lead não pôde ser removido de Leads (${motivo}). Remova-o manualmente para não ficar duplicado.`
        );
    }
}
