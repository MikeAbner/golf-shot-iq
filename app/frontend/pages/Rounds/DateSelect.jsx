import { Head, Link, router } from "@inertiajs/react"
import { useState } from "react"
import AppNavbar from "../../components/AppNavbar"

const PLAYED_ON_STORAGE_KEY = "new-round-played-on"

export default function DateSelect() {
  const [playedOn, setPlayedOn] = useState(loadPlayedOn)
  const canContinue = playedOn.length > 0

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!canContinue) {
      return
    }

    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(PLAYED_ON_STORAGE_KEY, playedOn)
    }

    router.get("/rounds/new/course-search")
  }

  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title="Date Select" />
      <AppNavbar signedIn />

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="card w-full max-w-md rounded-none bg-base-100 shadow-sm">
          <div className="card-body gap-2">
            <h1 className="card-title text-2xl">When did you play?</h1>

            <form onSubmit={handleSubmit} className="space-y-0.5">
              <fieldset className="fieldset gap-0.5">
                <div className="flex items-center justify-between">
                  <legend className="fieldset-legend mb-0 font-semibold text-base-content">Round Date</legend>
                  <p className="label pl-1 py-0 text-xs text-error">
                    <span className="invisible">placeholder</span>
                  </p>
                </div>
                <input
                  type="date"
                  name="played_on"
                  required
                  value={playedOn}
                  onChange={(event) => setPlayedOn(event.target.value)}
                  className="input w-full rounded-none border border-base-content/25 text-base-content placeholder:text-neutral/90 focus:border-primary focus:outline-none"
                />
              </fieldset>

              <div className="card-actions justify-between items-center">
                <Link href="/app" className="link text-base-content/70 hover:text-base-content">
                  Cancel
                </Link>
                <button type="submit" disabled={!canContinue} className="btn btn-primary rounded-none">
                  Continue
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}

function loadPlayedOn() {
  if (typeof window === "undefined") {
    return ""
  }

  return window.sessionStorage.getItem(PLAYED_ON_STORAGE_KEY) || ""
}
