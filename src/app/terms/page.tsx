import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Short terms for using peedeeif.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Terms</h1>
      <p className="text-sm">
        peedeeif is a local and self-hosted tool for working on PDFs. It is not sold as a service, and these terms are not a commercial contract.
      </p>
      <p className="text-sm">
        A signature made here is a picture placed on the page. It is not a certified digital signature and it does not prove who signed.
      </p>
      <p className="text-sm">
        The software is provided as it is, without a warranty. You are responsible for the files you upload and for the repositories you connect.
      </p>
    </main>
  );
}
