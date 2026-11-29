import { useState, type FormEvent } from "react";
import type { ContactInput } from "../context/ContactsContext";
import { formatCnpj, onlyDigits } from "../utils/cnpj";
import { formatPhone } from "../utils/phone";

type ContactFormProps = {
    initialValues?: ContactInput;
    submitLabel: string;
    onSubmit: (data: ContactInput) => void;
    onCancel: () => void;
    submitting?: boolean;
    serverError?: string | null;
    /** Na edição o CNPJ é a chave primária do cliente e não pode ser alterado. */
    lockCnpj?: boolean;
};

const empty: ContactInput = { name: "", email: "", cnpj: "", phone: "" };

function ContactForm({ initialValues = empty, submitLabel, onSubmit, onCancel, submitting = false, serverError, lockCnpj = false }: ContactFormProps) {
    // O input mostra o CNPJ com máscara; o valor enviado ao submeter é só dígitos
    const [values, setValues] = useState<ContactInput>({ ...initialValues, cnpj: formatCnpj(initialValues.cnpj) });
    const [errors, setErrors] = useState<{ name?: string; email?: string; cnpj?: string; phone?: string }>({});

    const set = (field: keyof ContactInput, value: string) =>
        setValues(prev => ({ ...prev, [field]: value }));

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (submitting) return;
        const newErrors: { name?: string; email?: string; cnpj?: string; phone?: string } = {};
        if (!values.name.trim()) newErrors.name = "O nome é obrigatório.";
        if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) newErrors.email = "E-mail inválido.";
        if (!onlyDigits(values.cnpj)) newErrors.cnpj = "O CNPJ é obrigatório.";
        const phoneDigits = onlyDigits(values.phone);
        if (phoneDigits && phoneDigits.length < 10) newErrors.phone = "Telefone inválido. Informe o DDD e o número.";
        setErrors(newErrors);
        if (Object.keys(newErrors).length === 0) {
            onSubmit({ name: values.name.trim(), email: values.email.trim(), cnpj: onlyDigits(values.cnpj), phone: values.phone });
        }
    }

    return (
        <form onSubmit={handleSubmit} className="client-form" noValidate>
            <div className="client-modal-body">
                {serverError && <div className="client-server-error" role="alert">{serverError}</div>}

                <div className="mb-3">
                    <label className="client-label" htmlFor="contact-name">Nome *</label>
                    <input
                        id="contact-name"
                        className="form-control client-input"
                        value={values.name}
                        placeholder="Ex.: Acme Ltda"
                        aria-invalid={!!errors.name}
                        onChange={e => set("name", e.target.value)}
                    />
                    {errors.name && <div className="client-error">{errors.name}</div>}
                </div>
                <div className="mb-3">
                    <label className="client-label" htmlFor="contact-email">E-mail</label>
                    <input
                        id="contact-email"
                        className="form-control client-input"
                        type="email"
                        value={values.email}
                        placeholder="contato@empresa.com"
                        aria-invalid={!!errors.email}
                        onChange={e => set("email", e.target.value)}
                    />
                    {errors.email && <div className="client-error">{errors.email}</div>}
                </div>
                <div className="row">
                    <div className="col-12 col-sm-6 mb-3">
                        <label className="client-label" htmlFor="contact-phone">Telefone</label>
                        <input
                            id="contact-phone"
                            className="form-control client-input"
                            type="tel"
                            inputMode="tel"
                            value={values.phone}
                            placeholder="(11) 91234-5678"
                            aria-invalid={!!errors.phone}
                            onChange={e => set("phone", formatPhone(e.target.value))}
                        />
                        {errors.phone && <div className="client-error">{errors.phone}</div>}
                    </div>
                    <div className="col-12 col-sm-6 mb-3">
                        <label className="client-label" htmlFor="contact-cnpj">CNPJ{lockCnpj ? "" : " *"}</label>
                        <input
                            id="contact-cnpj"
                            className="form-control client-input"
                            inputMode="numeric"
                            value={values.cnpj}
                            placeholder="00.000.000/0000-00"
                            disabled={lockCnpj}
                            aria-invalid={!!errors.cnpj}
                            onChange={e => set("cnpj", formatCnpj(e.target.value))}
                        />
                        {lockCnpj && <div className="client-hint">O CNPJ não pode ser alterado.</div>}
                        {errors.cnpj && <div className="client-error">{errors.cnpj}</div>}
                    </div>
                </div>
            </div>
            <div className="client-modal-footer">
                <button type="button" className="cl-btn cl-btn-ghost" onClick={onCancel} disabled={submitting}>Cancelar</button>
                <button type="submit" className="cl-btn cl-btn-primary" disabled={submitting}>
                    {submitting ? "Salvando..." : submitLabel}
                </button>
            </div>
        </form>
    );
}

export default ContactForm;
