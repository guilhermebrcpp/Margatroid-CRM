// Comunicação com a API de clientes.
//
// Campos enviados ao banco: { cnpj: string, nome: string, email: string, telefone?: string }
// O CNPJ vai SEMPRE sem pontuação (14 dígitos, ex.: "00623904000173"), mesmo que a tela mostre a máscara.
// A normalização é feita aqui, na fronteira com a API, para nenhuma tela enviar o valor formatado por engano.
// O telefone só é enviado quando preenchido (ou quando está sendo apagado numa edição).
// Ele exige a coluna "telefone" na tabela cliente e que o backend aceite o campo.
//
// Rotas usadas (mesmo padrão das chamadas já existentes: /api/projeto, /api/cliente/:cnpj).
// Se alguma for diferente no backend, ajuste apenas aqui:
//   GET  /api/cliente          -> lista de clientes
//   POST /api/cliente          -> cria cliente
//   PUT  /api/cliente/:cnpj    -> atualiza cliente (troque para PATCH em UPDATE_METHOD se for o caso)

import { normalizeCnpj } from "../utils/cnpj";
import { request } from "./http";

const UPDATE_METHOD: "PUT" | "PATCH" = "PUT";

export type ClienteApi = {
    /** Chave primária. Enviado como texto com 14 dígitos, sem pontuação. (A API pode devolvê-lo como número.) */
    cnpj: string | number;
    nome: string;
    email: string;
    /** Somente dígitos, ex.: "11912345678". null apaga o telefone. */
    telefone?: string | number | null;
};

export async function fetchClientes(): Promise<ClienteApi[]> {
    const res = await request("/cliente");
    const json = await res.json();
    return Array.isArray(json) ? json : (json?.data ?? []);
}

/**
 * Monta o corpo enviado à API com o CNPJ sem pontuação.
 * Se o seu backend exigir o CNPJ como número JSON (e não texto), troque apenas aqui por Number(cnpj).
 */
const toPayload = (cliente: ClienteApi): ClienteApi => ({ ...cliente, cnpj: normalizeCnpj(cliente.cnpj) });

export async function createCliente(cliente: ClienteApi) {
    await request("/cliente", { method: "POST", body: toPayload(cliente) });
}

/** O cliente é identificado pelo CNPJ (chave primária), que também vai na URL. */
export async function updateCliente(cnpj: string | number, cliente: ClienteApi) {
    const pk = normalizeCnpj(cnpj);
    await request(`/cliente/${pk}`, { method: UPDATE_METHOD, body: toPayload({ ...cliente, cnpj: pk }) });
}
