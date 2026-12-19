"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { contactSchema, ContactFormData } from "../../config/contactSchema";
import { aboutContent } from "../../config/siteContent";
import Button from "../Button";
import InlineLink from "../InlineLink";
import TurnstileWidget from "./TurnstileWidget";

type FormStatus = "idle" | "success" | "error";
type FormPhase = "idle" | "verifying" | "sending";
type MessageFields = Omit<ContactFormData, "turnstileToken">;

const messageSchema = contactSchema.omit({ turnstileToken: true });

export default function ContactForm() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [status, setStatus] = useState<FormStatus>("idle");
  const [phase, setPhase] = useState<FormPhase>("idle");
  const [resetSignal, setResetSignal] = useState(0);
  // Cloudflare is contacted only after the visitor clicks Send (§25 TDDDG).
  const [verificationStarted, setVerificationStarted] = useState(false);
  const pendingRef = useRef<MessageFields | null>(null);
  const tokenRef = useRef("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MessageFields>({
    resolver: zodResolver(messageSchema),
    defaultValues: { name: "", email: "", message: "" },
  });

  async function send(values: MessageFields, turnstileToken: string) {
    pendingRef.current = null;
    setPhase("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, turnstileToken }),
      });

      if (!response.ok) throw new Error("Contact request failed");

      reset();
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      // Turnstile tokens are single-use, so get a fresh one for the next message.
      tokenRef.current = "";
      setResetSignal((current) => current + 1);
      setPhase("idle");
    }
  }

  function handleToken(token: string) {
    tokenRef.current = token;
    if (token && pendingRef.current) {
      void send(pendingRef.current, token);
    } else if (!token && pendingRef.current) {
      pendingRef.current = null;
      setPhase("idle");
      setStatus("error");
    }
  }

  function onSubmit(values: MessageFields) {
    setStatus("idle");
    if (tokenRef.current) {
      void send(values, tokenRef.current);
      return;
    }
    pendingRef.current = values;
    setPhase("verifying");
    setVerificationStarted(true);
  }

  const busy = phase !== "idle";

  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-bold tracking-tight">{aboutContent.contactForm.title}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
        <div>
          <label htmlFor="contact-name" className="text-sm font-semibold">
            {aboutContent.contactForm.nameLabel}
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            {...register("name")}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition-colors focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-700 dark:text-red-300">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="text-sm font-semibold">
            {aboutContent.contactForm.emailLabel}
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            {...register("email")}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition-colors focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-700 dark:text-red-300">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-message" className="text-sm font-semibold">
            {aboutContent.contactForm.messageLabel}
          </label>
          <textarea
            id="contact-message"
            rows={6}
            {...register("message")}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition-colors focus:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900"
          />
          {errors.message && (
            <p className="mt-1 text-sm text-red-700 dark:text-red-300">
              {errors.message.message}
            </p>
          )}
        </div>

        {!siteKey && (
          <p className="text-sm text-amber-700 dark:text-amber-300">
            {aboutContent.contactForm.verificationUnavailable}
          </p>
        )}
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {aboutContent.contactForm.verificationNotice}{" "}
          <InlineLink href="/privacy" className="underline underline-offset-4">
            {aboutContent.contactForm.privacyLinkLabel}
          </InlineLink>
          .
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={busy || !siteKey}>
            {phase === "verifying"
              ? aboutContent.contactForm.verifyingLabel
              : phase === "sending"
                ? aboutContent.contactForm.sendingLabel
                : aboutContent.contactForm.submitLabel}
          </Button>
          {siteKey && verificationStarted && (
            <div className="w-full min-w-0 sm:w-[300px]">
              <TurnstileWidget
                siteKey={siteKey}
                resetSignal={resetSignal}
                onTokenChange={handleToken}
              />
            </div>
          )}
        </div>

        {status === "success" && (
          <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            {aboutContent.contactForm.successMessage}
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">
            {aboutContent.contactForm.errorMessage}
          </p>
        )}
      </form>
    </section>
  );
}
