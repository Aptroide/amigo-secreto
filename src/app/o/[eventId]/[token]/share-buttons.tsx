"use client";

import { useState } from "react";

const absolute = (path: string) => `${window.location.origin}${path}`;

export function CopyButton({ path, label }: { path: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-secondary"
      onClick={async () => {
        await navigator.clipboard.writeText(absolute(path));
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }}
    >
      {copied ? "✅ ¡Copiado!" : label}
    </button>
  );
}

export function ShareButtons({ path, name, eventName }: { path: string; name: string; eventName: string }) {
  const openWhatsApp = () => {
    const message =
      `¡Hola ${name}! 🎁 Ya hicimos el sorteo del amigo invisible "${eventName}".\n\n` +
      `Tocá este link para ver a quién le regalás. Es solo para vos, no se lo pases a nadie:\n${absolute(path)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-whatsapp flex-1" onClick={openWhatsApp}>
        💬 Enviar por WhatsApp
      </button>
      <CopyButton path={path} label="📋 Copiar link" />
    </div>
  );
}
