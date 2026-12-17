"use client";

import { useState, type FormEvent } from "react";
import { PixelIcon } from "@/components/PixelIcon";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * Formulario de contacto. Envía a /api/contact; si el envío falla, el mensaje
 * de error ofrece el email directo para que nadie se quede sin escribirnos.
 */
export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "No hemos podido enviar el mensaje.");
      }
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No hemos podido enviar el mensaje.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="form-done" role="status">
        <p className="form-done__title">Mensaje recibido.</p>
        <p>Te contestamos nosotros mismos, desde {email}. Si es urgente, escríbenos directamente.</p>
        <button type="button" className="link-button" onClick={() => setStatus("idle")}>
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="f-name">Nombre</label>
        <input id="f-name" name="name" type="text" autoComplete="name" required maxLength={120} />
      </div>
      <div className="field">
        <label htmlFor="f-email">Email</label>
        <input id="f-email" name="email" type="email" autoComplete="email" required maxLength={200} />
      </div>
      <div className="field">
        <label htmlFor="f-company">
          Empresa <span className="field__opt">(opcional)</span>
        </label>
        <input id="f-company" name="company" type="text" autoComplete="organization" maxLength={160} />
      </div>
      <div className="field">
        <label htmlFor="f-message">Qué necesitas</label>
        <textarea
          id="f-message"
          name="message"
          rows={5}
          required
          maxLength={4000}
          aria-describedby="f-message-hint"
        />
        <p id="f-message-hint" className="field__hint">
          Unas líneas bastan: qué quieres construir o qué falla en lo que ya tienes.
        </p>
      </div>
      {/* Campo trampa para bots: oculto a personas y lectores de pantalla. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="f-website">No rellenes este campo</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form__actions">
        <button type="submit" className="button button--icon" disabled={status === "sending"}>
          <span className="button__icon" aria-hidden="true">
            <PixelIcon name="arrow" />
          </span>
          {status === "sending" ? "Enviando…" : "Enviar mensaje"}
        </button>
        {status === "error" && (
          <p className="form__error" role="alert">
            {error} Escríbenos a <a href={`mailto:${email}`}>{email}</a>.
          </p>
        )}
      </div>
    </form>
  );
}
