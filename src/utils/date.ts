// Datas da API. Datas só com dia ("2026-12-10") são tratadas como dia do calendário,
// sem conversão de fuso, para não aparecer um dia antes no Brasil.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const localIsoDate = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Exibe a data como AAAA-MM-DD. "—" quando não há data. */
export function formatDate(value?: string | null): string {
    if (!value) return "—";
    if (ISO_DATE.test(value)) return value;
    const d = new Date(value);
    return isNaN(d.getTime()) ? "—" : localIsoDate(d);
}

/** Valor para <input type="date"> (AAAA-MM-DD), ou "" quando não há data. */
export function toDateInput(value?: string | null): string {
    if (!value) return "";
    if (ISO_DATE.test(value)) return value;
    const d = new Date(value);
    return isNaN(d.getTime()) ? "" : localIsoDate(d);
}

/** Milissegundos para ordenar datas (sem data conta como mais antigo). */
export function timestamp(value?: string | null): number {
    if (!value) return 0;
    const t = new Date(value).getTime();
    return isNaN(t) ? 0 : t;
}
