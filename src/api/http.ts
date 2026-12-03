// Cliente HTTP compartilhado pelas chamadas à API (clientes, leads/chamados e projetos).

export const BASE_URL = "https://jaga-crm-back.vercel.app/api";

export async function request(path: string, init: { method?: string; body?: unknown } = {}) {
    let res: Response;
    try {
        res = await fetch(`${BASE_URL}${path}`, {
            method: init.method ?? "GET",
            // Só envia Content-Type quando há corpo (evita preflight desnecessário no GET)
            headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined,
            body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
        });
    } catch {
        throw new Error("Não foi possível conectar à API.");
    }

    if (!res.ok) {
        // Mostra o motivo que o backend devolveu (e registra tudo no console para depuração)
        const text = await res.text().catch(() => "");
        let detail = text;
        try {
            const body = JSON.parse(text);
            const parts = [body?.erro, body?.mensagem, body?.message, body?.error, body?.details, body?.hint].filter(
                (p): p is string => typeof p === "string" && p.length > 0
            );
            detail = parts.length > 0 ? parts.join(" — ") : text;
        } catch {
            // resposta sem JSON
        }
        if (detail.trim().startsWith("<")) detail = ""; // página HTML de erro, sem utilidade na tela
        console.error("Erro da API:", init.method ?? "GET", `${BASE_URL}${path}`, res.status, text, "payload:", init.body);
        throw new Error(
            detail ? `${detail.slice(0, 300)} (erro ${res.status})` : `A API respondeu com erro ${res.status}, sem detalhes.`
        );
    }
    return res;
}
