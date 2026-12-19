// Var olmayan sayfa ve etkinliklerde gösterilir.
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <>
      <h1>Aradığınız sayfa bulunamadı</h1>
      <p className="muted">Sayfa taşınmış veya silinmiş olabilir.</p>
      <Link href="/" className="button">
        Etkinliklere dön
      </Link>
    </>
  );
}
