// Projetos.
//
//   GET  /api/projeto       -> lista de projetos
//   POST /api/projeto       -> cria projeto
//   PATCH /api/projeto/:id  -> atualiza projeto (edição pelo detalhe do projeto)
//
// ATENÇÃO: a rota PATCH /api/projeto/:id precisa existir no backend.

import { request } from "./http";
import { deleteChamado, type ChamadoApi } from "./chamados";
import type { AgenteApi } from "./agentes";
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
    status?: number | null;
    /** Preenchida pelo próprio banco ao inserir. */
    data_inicio?: string | null;
    data_conclusao?: string | null;
};

/** Valor de "status" de um projeto recém-criado (a coluna não aceita null). Ajuste se 0 não for "novo". */
export const STATUS_PROJETO_INICIAL = 0;

/**
 * Rótulos do campo "status". Preencha conforme os valores do banco, ex.: { 0: "Pausado", 2: "Em andamento" }.
 * Enquanto estiver vazio, a tela mostra "Código <n>".
 */
export const STATUS_PROJETO_LABELS: Record<number, string> = {};

export const statusProjetoLabel = (status?: number | null): string => {
    if (status === undefined || status === null) return "—";
    return STATUS_PROJETO_LABELS[status] ?? `Código ${status}`;
};

export async function fetchProjetos(): Promise<ProjetoApi[]> {
    const res = await request("/projeto");
    const json = await res.json();
    return Array.isArray(json) ? json : (json?.data ?? []);
}

export async function createProjeto(projeto: {
    titulo: string;
    descricao: string;
    cnpj_cliente: number | string;
    /** Id de um agente já existente em "agente" (NOT NULL). */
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

/** Atualiza um projeto com PATCH. Envia o registro completo, sem o "id" no corpo. */
export async function updateProjeto(projeto: ProjetoApi) {
    if (projeto.id === undefined || projeto.id === null) {
        throw new Error('O projeto não tem o campo "id", necessário para editá-lo.');
    }
    const { id, ...dados } = projeto;
    await request(`/projeto/${encodeURIComponent(String(id))}`, {
        method: "PATCH",
        body: { ...dados, cnpj_cliente: normalizeCnpj(dados.cnpj_cliente) },
    });
}

/** O projeto foi criado, mas o lead de origem não pôde ser removido. */
export class LeadNaoRemovidoError extends Error {}

/**
 * Move um lead para projetos: cria o projeto com os dados do lead e o agente escolhido, e depois remove o lead.
 * A ordem é essa de propósito: se algo falhar no meio, nunca se perde o lead.
 * Campos copiados do lead: titulo, descricao, cnpj_cliente. O status inicial é definido em createProjeto.
 */
export async function converterLeadEmProjeto(lead: ChamadoApi, agente: AgenteApi) {
    if (lead.id === undefined || lead.id === null) {
        throw new Error('O lead não tem o campo "id", necessário para removê-lo de Leads.');
    }
    const idAgente = Number(agente.id);
    if (!Number.isInteger(idAgente)) {
        throw new Error("O agente selecionado não tem um id numérico válido.");
    }
    await createProjeto({
        titulo: lead.titulo,
        descricao: lead.conteudo ?? "",
        cnpj_cliente: lead.cnpj_cliente,
        id_agente: idAgente,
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
