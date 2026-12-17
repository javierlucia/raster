import { NextResponse } from "next/server";

/**
 * Recibe el formulario de contacto, lo valida y lo reenvía.
 *
 * Configuración (variable de entorno):
 *   CONTACT_WEBHOOK_URL  URL que recibirá un POST JSON con { name, email, company, message }.
 *                        Sirve con Make, Zapier, n8n, un webhook de Slack o vuestro propio servicio.
 *
 * Sin esa variable la ruta responde 503 y el formulario muestra el email directo.
 * PENDIENTE: decidir proveedor (p. ej. Resend para enviarlo como email).
 */

type Payload = { name?: unknown; email?: unknown; company?: unknown; message?: unknown; website?: unknown };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return NextResponse.json({ error: "El formulario llegó vacío." }, { status: 400 });
  }

  // Campo trampa relleno: es un bot. Respondemos OK sin hacer nada.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const data = {
    name: clean(body.name, 120),
    email: clean(body.email, 200),
    company: clean(body.company, 160),
    message: clean(body.message, 4000),
  };

  if (!data.name || !data.message) {
    return NextResponse.json({ error: "Falta tu nombre o el mensaje." }, { status: 400 });
  }
  if (!EMAIL_RE.test(data.email)) {
    return NextResponse.json({ error: "El email no parece válido; revísalo." }, { status: 400 });
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (!webhook) {
    return NextResponse.json(
      { error: "El formulario todavía no está conectado." },
      { status: 503 },
    );
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, receivedAt: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(String(res.status));
  } catch {
    return NextResponse.json({ error: "No hemos podido enviar el mensaje." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
