import { Head, Link, usePage } from "@inertiajs/react"
import AppNavbar from "../../components/AppNavbar"

export default function AppShow() {
  const { user, newRoundPath, rounds } = usePage().props

  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title="App" />
      <AppNavbar signedIn />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="card h-fit w-full rounded-none bg-base-100 shadow-sm">
          <div className="card-body">
            <h1 className="card-title text-2xl">Golf Shot IQ App</h1>
            <p>Welcome back, {user?.email}.</p>
            <div className="mt-4">
              <Link href={newRoundPath} className="btn btn-primary rounded-none">
                Add Round
              </Link>
            </div>
          </div>
        </section>

        <section className="card h-fit w-full rounded-none bg-base-100 shadow-sm">
          <div className="card-body">
            <h2 className="card-title text-xl">Rounds</h2>

            {rounds.length === 0 ? (
              <p className="text-base-content/80">No rounds entered yet.</p>
            ) : (
              <ul className="divide-y divide-base-300 border border-base-300">
                {rounds.map((round) => (
                  <li key={round.externalId} className="flex items-center justify-between gap-3 p-3">
                    <div>
                      <p className="font-medium">{round.courseName}</p>
                      <p className="text-sm text-base-content/75">{round.playedOn}</p>
                    </div>
                    <Link href={round.showPath} className="btn btn-ghost btn-sm rounded-none">
                      Open
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
