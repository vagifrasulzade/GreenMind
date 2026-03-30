import Container from "@/components/layout/Container";

export default function BlogLoadingPage() {
  return (
    <main className="bg-white py-12">
      <Container>
        <div className="mx-auto max-w-3xl space-y-4 text-center">
          <div className="mx-auto h-5 w-40 animate-pulse rounded bg-zinc-200" />
          <div className="mx-auto h-10 w-72 animate-pulse rounded bg-zinc-200" />
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              <div className="h-44 animate-pulse bg-zinc-100" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-28 animate-pulse rounded bg-zinc-100" />
                <div className="h-5 w-full animate-pulse rounded bg-zinc-100" />
                <div className="h-4 w-11/12 animate-pulse rounded bg-zinc-100" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </main>
  );
}
