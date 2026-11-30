export default function FloatingActions({ phone, primary }: { phone?: string | null; primary?: string }) {
  const wa = String(phone || "").replace(/\D/g, "");
  // Se o negócio não tem telefone, não mostra botão nenhum
  // Assim o salão nunca mais mostra o WhatsApp do Alive
  if (!wa) return null;
  return (
    <a
      href={`https://wa.me/${wa}?text=${encodeURIComponent("Olá! Vim do site.")}`}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 right-5 z-[95] w-14 h-14 rounded-full grid place-items-center text-2xl text-white shadow-2xl hover:scale-105 transition"
      style={{ background: "#25D366" }}
      aria-label="WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="28" height="28" fill="white"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.9 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.6.1-.7l.4-.5c.1-.2.1-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.6 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" /></svg>
    </a>
  );
}