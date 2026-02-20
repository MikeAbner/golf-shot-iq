import { Head, usePage } from "@inertiajs/react"
import AppNavbar from "../../components/AppNavbar"

export default function RoundShow() {
  const { round } = usePage().props

  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title="Round Entry" />
      <AppNavbar signedIn />

      <div className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <section className="card h-fit w-full rounded-none bg-base-100 shadow-sm">
          <div className="card-body gap-2">
            <h1 className="card-title text-2xl">Round Entry</h1>
            <p>
              Course: <span className="font-semibold">{round.courseName}</span>
            </p>
            <p>
              Tee Box: <span className="font-semibold">{round.teeName}</span>
            </p>
            <p className="text-sm text-base-content/70">
              Round ID: <span className="font-mono">{round.externalId}</span>
            </p>
            <p className="mt-2">Round entry details are coming soon.</p>
          </div>
        </section>
      </div>
    </main>
  )
}
