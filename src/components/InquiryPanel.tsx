"use client";

import { useMemo, useState } from "react";
import { CircleCheck, Mail, MessageCircle, MessageSquare, Save, Send, Smartphone } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { CONTACT, hasPlaceholderContact, mailtoHref, whatsappHref } from "@/lib/contact";
import { t } from "@/lib/i18n";
import { buildInquiryMessage } from "@/lib/summary";
import type { AppState, InquiryChannel, InquiryDraft, Lang } from "@/lib/types";

interface Props {
  lang: Lang;
  state: AppState;
  onDraft: (patch: Partial<InquiryDraft>) => void;
  onCreateInquiry: (input: { channel: InquiryChannel; draft: InquiryDraft }) => string;
}

export default function InquiryPanel({ lang, state, onDraft, onCreateInquiry }: Props) {
  const draft = state.inquiryDraft;
  const [statusKey, setStatusKey] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<"ok" | "err">("ok");
  const [lastRef, setLastRef] = useState<string | null>(null);
  const placeholder = hasPlaceholderContact();

  const message = useMemo(
    () => buildInquiryMessage(state.summaryLang, state, draft),
    [state, draft]
  );
  const mailHref = useMemo(() => mailtoHref(message.subject, message.body), [message]);
  const waHref = useMemo(() => whatsappHref(`${message.subject}\n\n${message.body}`), [message]);

  const openExternal = (url: string) => {
    try {
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      // WebViews may block window.open — the summary is already on the clipboard.
    }
  };

  const handleCopyAndOpen = async (url: string, okKey: string) => {
    const ok = await copyText(message.body);
    setStatusKind(ok ? "ok" : "err");
    setStatusKey(ok ? okKey : "inq_copy_failed");
    openExternal(url);
  };

  const handleSave = () => {
    const ref = onCreateInquiry({ channel: "demo", draft });
    setLastRef(ref);
    setStatusKey(null);
  };

  return (
    <div className="card" id="direct-inquiry" data-testid="direct-inquiry">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h3 className="card-title flex items-center gap-2 text-[16px] lg:text-[17px]">
          <span className="text-[color:var(--brass)]">
            <Send size={17} strokeWidth={2.2} />
          </span>
          {t(lang, "inq_h")}
        </h3>
        {placeholder && (
          <span
            className="inline-block max-w-full rounded-2xl border border-[color:var(--brass)] bg-[color:var(--brass-soft)] px-3 py-1 text-left text-[11px] font-semibold leading-snug text-[color:var(--ink)]"
            data-testid="inq-placeholder-badge"
          >
            {t(lang, "inq_badge")}
          </span>
        )}
      </div>
      <p className="mb-3 text-[13px] leading-relaxed text-[color:var(--muted)]">{t(lang, "inq_sub")}</p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="inq-name"
            className="mb-1.5 block text-[12px] font-semibold text-[color:var(--muted)]"
          >
            {t(lang, "inq_lbl_name")}
          </label>
          <input
            id="inq-name"
            type="text"
            className="field"
            value={draft.name}
            onChange={(e) => onDraft({ name: e.target.value.slice(0, 80) })}
            placeholder={t(lang, "inq_ph_name")}
            maxLength={80}
            data-testid="inq-name"
          />
        </div>
        <div>
          <label
            htmlFor="inq-contact"
            className="mb-1.5 block text-[12px] font-semibold text-[color:var(--muted)]"
          >
            {t(lang, "inq_lbl_contact")}
          </label>
          <input
            id="inq-contact"
            type="text"
            className="field"
            value={draft.contact}
            onChange={(e) => onDraft({ contact: e.target.value.slice(0, 120) })}
            placeholder={t(lang, "inq_ph_contact")}
            maxLength={120}
            data-testid="inq-contact"
          />
        </div>
        <div>
          <div className="mb-1.5 text-[12px] font-semibold text-[color:var(--muted)]">
            {t(lang, "inq_lbl_reply_lang")}
          </div>
          <div
            className="grid grid-cols-2 gap-1.5"
            role="group"
            aria-label={t(lang, "inq_lang_aria")}
          >
            <button
              type="button"
              className={`seg-btn ${draft.replyLang === "en" ? "active" : ""}`}
              onClick={() => onDraft({ replyLang: "en" })}
              aria-pressed={draft.replyLang === "en"}
              data-testid="inq-lang-en"
            >
              {t(lang, "summary_lang_en")}
            </button>
            <button
              type="button"
              className={`seg-btn ${draft.replyLang === "ko" ? "active" : ""}`}
              onClick={() => onDraft({ replyLang: "ko" })}
              aria-pressed={draft.replyLang === "ko"}
              data-testid="inq-lang-ko"
            >
              {t(lang, "summary_lang_ko")}
            </button>
          </div>
        </div>
        <div>
          <label
            htmlFor="inq-note"
            className="mb-1.5 block text-[12px] font-semibold text-[color:var(--muted)]"
          >
            {t(lang, "inq_lbl_note")}
          </label>
          <input
            id="inq-note"
            type="text"
            className="field"
            value={draft.note}
            onChange={(e) => onDraft({ note: e.target.value.slice(0, 280) })}
            placeholder={t(lang, "inq_ph_note")}
            maxLength={280}
            data-testid="inq-note"
          />
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 text-[12px] font-semibold text-[color:var(--muted)]">
          {t(lang, "inq_channels_h")}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label={t(lang, "inq_channels_aria")}>
          <a
            className="btn-secondary"
            href={mailHref}
            data-testid="inq-email"
            aria-label={t(lang, "inq_send_email")}
          >
            <Mail size={16} strokeWidth={2.4} />
            {t(lang, "inq_send_email")}
          </a>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleCopyAndOpen(CONTACT.kakaoUrl, "inq_kakao_copied")}
            data-testid="inq-kakao"
          >
            <MessageCircle size={16} strokeWidth={2.4} />
            {t(lang, "inq_send_kakao")}
          </button>
          <a
            className="btn-secondary"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="inq-whatsapp"
            aria-label={t(lang, "inq_send_whatsapp")}
          >
            <Smartphone size={16} strokeWidth={2.4} />
            {t(lang, "inq_send_whatsapp")}
          </a>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleCopyAndOpen(CONTACT.messengerUrl, "inq_messenger_copied")}
            data-testid="inq-messenger"
          >
            <MessageSquare size={16} strokeWidth={2.4} />
            {t(lang, "inq_send_messenger")}
          </button>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-[color:var(--muted)]">{t(lang, "inq_attach_note")}</p>

        <button
          type="button"
          className="btn-primary mt-3 w-full"
          onClick={handleSave}
          data-testid="inq-save"
        >
          <Save size={16} strokeWidth={2.4} />
          {t(lang, "inq_save_btn")}
        </button>

        {statusKey && (
          <div
            className={`${statusKind === "ok" ? "alert-ok" : "alert-danger"} mt-2.5`}
            role="status"
            aria-live="polite"
            data-testid="inq-status"
          >
            <CircleCheck size={16} strokeWidth={2.4} className="mt-0.5 flex-none" />
            <span>
              {t(lang, statusKey)}
              {placeholder ? ` ${t(lang, "inq_placeholder_note")}` : ""}
            </span>
          </div>
        )}

        {lastRef && (
          <div className="alert-ok mt-2.5" role="status" data-testid="inq-confirmation">
            <CircleCheck size={16} strokeWidth={2.4} className="mt-0.5 flex-none" />
            <span>{t(lang, "inq_saved_msg", { ref: lastRef })}</span>
          </div>
        )}
      </div>
    </div>
  );
}
