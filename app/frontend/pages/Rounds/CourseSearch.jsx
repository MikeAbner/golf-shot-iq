import { Head } from "@inertiajs/react"
import AppNavbar from "../../components/AppNavbar"

export default function CourseSearch() {
  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title="Add Round" />
      <AppNavbar signedIn />

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="card w-full max-w-md rounded-none bg-base-100 shadow-sm">
          <div className="card-body gap-2">
            <h1 className="card-title text-2xl">What course did you play?</h1>

            <form action="/rounds/new/course-select" method="get" className="space-y-0.5">
              <fieldset className="fieldset gap-0.5">
                <div className="flex items-center justify-between">
                  <legend className="fieldset-legend mb-0 font-semibold text-base-content">Course Name</legend>
                  <p className="label pl-1 py-0 text-xs text-error">
                    <span className="invisible">placeholder</span>
                  </p>
                </div>
                <input
                  type="text"
                  name="query"
                  required
                  className="input w-full rounded-none border border-base-content/25 text-base-content placeholder:text-neutral/90 focus:border-primary focus:outline-none"
                  placeholder="Type a course name"
                />
              </fieldset>

              <div className="card-actions justify-between items-center">
                <a href="/rounds/new/date-select" className="link text-base-content/70 hover:text-base-content">
                  Back
                </a>
                <button type="submit" className="btn btn-primary rounded-none">
                  Search
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
