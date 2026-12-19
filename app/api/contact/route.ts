import { contactSchema } from "../../../config/contactSchema";
import { contactEmailContent } from "../../../config/contactEmail";

export const runtime = "nodejs";

function jsonError(message: string, status: number) {
  return Response.json({ message }, { status });
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildEmailBody(name: string, email: string, message: string) {
  const safeName = escapeHtml(name || contactEmailContent.anonymousName);
  const safeEmail = escapeHtml(email);
  const shownEmail = email || contactEmailContent.notProvided;
  const hint = email ? contactEmailContent.replyHint : contactEmailContent.noReplyHint;
  const safeMessage = escapeHtml(message).replaceAll("\n", "<br />");

  return {
    text: `${contactEmailContent.heading}\n\n${contactEmailContent.introduction}\n\n${contactEmailContent.nameLabel}: ${name || contactEmailContent.anonymousName}\n${contactEmailContent.emailLabel}: ${shownEmail}\n\n${contactEmailContent.messageLabel}:\n${message}\n\n${hint}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #253047; line-height: 1.6; max-width: 640px; margin: 0 auto;">
        <h1 style="font-size: 24px; margin-bottom: 12px;">${contactEmailContent.heading}</h1>
        <p style="color: #5f6878;">${contactEmailContent.introduction}</p>
        <div style="background: #f6f7f9; border-radius: 12px; padding: 20px; margin: 24px 0;">
          <p style="margin: 0 0 8px;"><strong>${contactEmailContent.nameLabel}:</strong> ${safeName}</p>
          <p style="margin: 0;"><strong>${contactEmailContent.emailLabel}:</strong> ${email ? `<a href="mailto:${safeEmail}">${safeEmail}</a>` : contactEmailContent.notProvided}</p>
        </div>
        <h2 style="font-size: 18px; margin-bottom: 8px;">${contactEmailContent.messageLabel}</h2>
        <div style="border-left: 4px solid #253047; padding: 4px 0 4px 16px;">${safeMessage}</div>
        <p style="color: #5f6878; font-size: 14px; margin-top: 28px;">${hint}</p>
      </div>
    `,
  };
}

async function verifyTurnstile(token: string, secret: string) {
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token }),
      },
    );

    if (!response.ok) return "unavailable" as const;

    const result = (await response.json()) as { success?: unknown };
    return result.success === true ? ("valid" as const) : ("invalid" as const);
  } catch {
    return "unavailable" as const;
  }
}

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Invalid request.", 400);
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return jsonError("Please complete all fields.", 400);
  }
  const { name, email, message, turnstileToken } = parsed.data;

  const resendApiKey = process.env.RESEND_API_KEY;
  const contactEmail = process.env.CONTACT_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

  if (!resendApiKey || !contactEmail || !fromEmail || !turnstileSecret) {
    return jsonError("Contact service is not configured.", 503);
  }

  const verification = await verifyTurnstile(turnstileToken, turnstileSecret);
  if (verification === "unavailable") {
    return jsonError("Verification service is unavailable. Please try again.", 502);
  }
  if (verification !== "valid") {
    return jsonError("Verification failed. Please try again.", 400);
  }

  const emailBody = buildEmailBody(name, email, message);

  const resendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [contactEmail],
      ...(email && { reply_to: email }),
      subject: `${contactEmailContent.subjectPrefix}: ${name || contactEmailContent.anonymousName}`,
      text: emailBody.text,
      html: emailBody.html,
    }),
  });

  if (!resendResponse.ok) {
    return jsonError("Message delivery failed. Please try again later.", 502);
  }

  return Response.json({ message: "Message sent." });
}
