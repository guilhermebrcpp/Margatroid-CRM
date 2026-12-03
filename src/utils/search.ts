// Normaliza texto para pesquisa: sem acentos e sem diferença entre maiúsculas e minúsculas.
export const normalizeText = (s: string) =>
    s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
