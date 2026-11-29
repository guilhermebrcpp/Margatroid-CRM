import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { createCliente, fetchClientes, updateCliente, type ClienteApi } from "../api/clientes";
import { normalizeCnpj, onlyDigits } from "../utils/cnpj";
import { formatPhone } from "../utils/phone";

export type Contact = {
    /** Chave primária do cliente: CNPJ com 14 dígitos, SEM pontuação. Para exibir, use formatCnpj(). */
    cnpj: string;
    name: string;
    email: string;
    /** Telefone formatado para exibição ("" quando não informado). */
    phone: string;
};

/** Dados do formulário. O CNPJ pode vir com máscara; é normalizado antes de ir para a API. */
export type ContactInput = Contact;

type ContactsContextType = {
    contacts: Contact[];
    loading: boolean;
    error: string | null;
    reload: () => Promise<void>;
    addContact: (data: ContactInput) => Promise<void>;
    updateContact: (cnpj: string, data: ContactInput) => Promise<void>;
    getContact: (cnpj: string) => Contact | undefined;
};

const toContact = (c: ClienteApi): Contact => ({
    cnpj: normalizeCnpj(c.cnpj),
    name: c.nome ?? "",
    email: c.email ?? "",
    phone: c.telefone ? formatPhone(c.telefone) : "",
});

const ContactsContext = createContext<ContactsContextType | null>(null);

export function ContactsProvider({ children }: { children: ReactNode }) {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // silent: recarrega a lista em segundo plano, sem spinner nem mensagem de erro
    const load = useCallback(async (silent = false) => {
        if (!silent) {
            setLoading(true);
            setError(null);
        }
        try {
            const list = await fetchClientes();
            setContacts(list.map(toContact));
        } catch (e) {
            if (!silent) setError(e instanceof Error ? e.message : "Erro ao carregar os clientes.");
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const reload = useCallback(() => load(), [load]);

    const addContact = async (data: ContactInput) => {
        const phone = onlyDigits(data.phone);
        const cliente: ClienteApi = {
            cnpj: normalizeCnpj(data.cnpj),
            nome: data.name,
            email: data.email,
            ...(phone ? { telefone: phone } : {}),
        };
        await createCliente(cliente);
        setContacts(prev => [...prev, toContact(cliente)]);
        load(true);
    };

    const updateContact = async (cnpj: string, data: ContactInput) => {
        // O CNPJ é a chave primária e não muda na edição: vale o que veio da rota, não o do formulário
        const pk = normalizeCnpj(cnpj);
        const phone = onlyDigits(data.phone);
        const hadPhone = !!contacts.find(c => c.cnpj === pk)?.phone;
        const cliente: ClienteApi = {
            cnpj: pk,
            nome: data.name,
            email: data.email,
            // Se o telefone foi apagado, envia null para limpar; se nunca teve, nem envia o campo
            ...(phone || hadPhone ? { telefone: phone || null } : {}),
        };
        await updateCliente(pk, cliente);
        setContacts(prev => prev.map(c => (c.cnpj === pk ? toContact(cliente) : c)));
        load(true);
    };

    // Aceita o CNPJ com ou sem pontuação
    const getContact = useCallback((cnpj: string) => {
        const pk = normalizeCnpj(cnpj);
        return contacts.find(c => c.cnpj === pk);
    }, [contacts]);

    return (
        <ContactsContext.Provider value={{ contacts, loading, error, reload, addContact, updateContact, getContact }}>
            {children}
        </ContactsContext.Provider>
    );
}

export function useContacts() {
    const ctx = useContext(ContactsContext);
    if (!ctx) throw new Error("useContacts deve ser usado dentro de ContactsProvider");
    return ctx;
}
