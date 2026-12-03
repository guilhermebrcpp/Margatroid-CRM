export const onlyDigits = (v: string | number | null | undefined) => String(v ?? "").replace(/\D/g, "");

/** Máscara progressiva: 00.000.000/0000-00 */
export function formatCnpj(value: string) {
    return onlyDigits(value)
        .slice(0, 14)
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        .replace(/\.(\d{3})(\d)/, ".$1/$2")
        .replace(/(\d{4})(\d)/, "$1-$2");
}

/**
 * Forma canônica do CNPJ: 14 dígitos, sem pontuação (ex.: "00623904000173").
 * É a chave primária do cliente: usada na API, na rota e para comparar clientes.
 * Completa com zeros à esquerda, que se perdem quando o banco guarda o CNPJ como número.
 */
export const normalizeCnpj = (v: string | number | null | undefined) => onlyDigits(v).padStart(14, "0");

/** Exibe um CNPJ (com ou sem pontuação) no formato 00.000.000/0000-00. */
export const formatStoredCnpj = (v: string | number) => formatCnpj(normalizeCnpj(v));
