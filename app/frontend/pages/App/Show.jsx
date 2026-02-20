import { Head, Link, usePage } from "@inertiajs/react"
import AppNavbar from "../../components/AppNavbar"

export default function AppShow() {
  const { user, newRoundDateSelectPath } = usePage().props

  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title="App" />
      <AppNavbar signedIn />

      <div className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <section className="card h-fit w-full rounded-none bg-base-100 shadow-sm">
          <div className="card-body">
            <h1 className="card-title text-2xl">Golf Shot IQ App</h1>
            <p>Welcome back, {user?.email}.</p>
            <div className="mt-4">
              <Link href={newRoundDateSelectPath} className="btn btn-primary rounded-none">
                Add Round
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
