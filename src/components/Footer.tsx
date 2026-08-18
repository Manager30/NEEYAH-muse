export default function Footer() {
  return (
    <footer className="w-full border-t border-black/[0.04] bg-transparent mt-16">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold">NEEYAH Muse</div>
            <div className="text-xs text-zinc-500">
              Editorial unisex fashion
            </div>
          </div>
          <div className="flex gap-4 text-sm text-zinc-600">
            <a href="#">Instagram</a>
            <a href="#">WhatsApp</a>
            <a href="#">TikTok</a>
          </div>
        </div>
        <div className="mt-8 text-xs text-zinc-500">
          © {new Date().getFullYear()} NEEYAH Muse — All rights reserved.
        </div>
      </div>
    </footer>
  );
}
