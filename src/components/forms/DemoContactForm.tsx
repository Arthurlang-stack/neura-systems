"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { CheckIcon } from "@/components/ui/Icons";

type Field = "name" | "email" | "interest" | "message";
type Errors = Partial<Record<Field, string>>;
const subscribe = () => () => {};

export function DemoContactForm() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [errors, setErrors] = useState<Errors>({});
  const [complete, setComplete] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Errors = {};
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (name.length < 2)
      next.name = "Informe um nome com pelo menos dois caracteres.";
    if (
      !email ||
      (form.current?.elements.namedItem("email") as HTMLInputElement).validity
        .typeMismatch
    )
      next.email = "Informe um endereço de e-mail válido.";
    if (!data.get("interest")) next.interest = "Selecione uma área de interesse.";
    if (message.length < 10)
      next.message = "Descreva sua ideia com pelo menos dez caracteres.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      (form.current?.elements.namedItem(first) as HTMLElement)?.focus();
      return;
    }
    // Demo only: no fetch, storage, analytics or transmission of the entered fields.
    form.current?.reset();
    setComplete(true);
    requestAnimationFrame(() => success.current?.focus());
  }

  return (
    <div className="contact-form-wrap">
      <noscript>
        <p className="form-notice">
          Ative o JavaScript para experimentar o formulário demonstrativo.
          Nenhum dado é enviado.
        </p>
      </noscript>
      {complete ? (
        <div className="form-success" ref={success} tabIndex={-1} role="status">
          <span className="success-check">
            <CheckIcon />
          </span>
          <h3>
            Uma boa ideia
            <br />
            começa uma conversa.
          </h3>
          <p>Demonstração concluída. Nenhuma mensagem foi enviada.</p>
          <p>Os dados preenchidos foram descartados e não foram armazenados.</p>
          <button
            type="button"
            className="button button-outline"
            onClick={() => {
              setComplete(false);
              requestAnimationFrame(() =>
                (
                  form.current?.elements.namedItem("name") as HTMLElement
                )?.focus(),
              );
            }}
          >
            Explorar o formulário novamente
          </button>
        </div>
      ) : (
        <form
          ref={form}
          onSubmit={submit}
          noValidate
          aria-describedby="form-notice"
        >
          <fieldset disabled={!hydrated}>
              <p id="form-notice" className="form-notice">
              Experimente com dados fictícios. Nada será enviado ou armazenado.
            </p>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="contact-name">
                  Nome <span>(obrigatório)</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  autoComplete="off"
                  placeholder="Como podemos chamar você?"
                  required
                  minLength={2}
                  maxLength={80}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                />
                {errors.name && (
                  <p id="name-error" className="field-error">
                    {errors.name}
                  </p>
                )}
              </div>
              <div className="form-field">
                <label htmlFor="contact-email">
                  E-mail <span>(obrigatório)</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="off"
                  placeholder="voce@exemplo.com"
                  required
                  maxLength={160}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
                {errors.email && (
                  <p id="email-error" className="field-error">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="contact-company">Empresa <span>(opcional)</span></label>
                <input id="contact-company" name="company" autoComplete="off" maxLength={120} />
              </div>
              <div className="form-field">
                <label htmlFor="contact-interest">Área de interesse <span>(obrigatório)</span></label>
                <select id="contact-interest" name="interest" defaultValue="" required
                  aria-invalid={!!errors.interest}
                  aria-describedby={errors.interest ? "interest-error" : undefined}>
                  <option value="" disabled>Selecione uma área</option>
                  <option>Inteligência artificial</option>
                  <option>Automação empresarial</option>
                  <option>Análise de dados</option>
                  <option>Ainda estou descobrindo</option>
                </select>
                {errors.interest && <p id="interest-error" className="field-error">{errors.interest}</p>}
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="contact-message">
                Descrição do projeto <span>(obrigatório)</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={3}
                required
                minLength={10}
                maxLength={1500}
                placeholder="Que desafio você gostaria de transformar?"
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "message-error" : undefined}
              />
              {errors.message && (
                <p id="message-error" className="field-error">
                  {errors.message}
                </p>
              )}
            </div>
            <div className="form-submit">
              <button className="button button-primary" type="submit">
                Validar demonstração
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}
