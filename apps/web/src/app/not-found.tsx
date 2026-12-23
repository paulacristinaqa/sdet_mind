import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto mt-[9vh] max-w-lg space-y-4 px-5">
      <h1>Página não encontrada</h1>
      <p>O endereço não corresponde a nenhuma tela.</p>
      <Link href="/" className="text-link">
        Voltar à Central de comando
      </Link>
    </main>
  );
}
