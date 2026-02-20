import { Head, Link, router, usePage } from "@inertiajs/react"
import { useState } from "react"
import AppNavbar from "../../components/AppNavbar"

const PLAYED_ON_STORAGE_KEY = "new-round-played-on"

export default function TeeSelect() {
  const { course, tees } = usePage().props
  const [selectedTeeExternalId, setSelectedTeeExternalId] = useState("")
  const measurementLabel = course.measurementType === "meters" ? "Meters" : "Yards"
  const canStartRound = selectedTeeExternalId.length > 0

  const handleStartRound = (event) => {
    event.preventDefault()

    if (!canStartRound) {
      return
    }

    router.post("/rounds", {
      course_external_id: course.externalId,
      tee_external_id: selectedTeeExternalId,
      played_on: loadPlayedOn()
    })
  }

  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title="Select Tee Box" />
      <AppNavbar signedIn />

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="card w-full max-w-md rounded-none bg-base-100 shadow-sm">
          <div className="card-body gap-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="card-title text-2xl">What Tee Box did you play?</h1>
              </div>
            </div>

            <form onSubmit={handleStartRound} className="space-y-3">
              <fieldset className="space-y-3">
                {tees.map((tee) => {
                  const isSelected = selectedTeeExternalId === tee.externalId

                  return (
                    <label
                      key={tee.externalId}
                      className={`block cursor-pointer border p-4 transition-colors ${
                        isSelected ? "border-primary bg-base-200" : "border-base-300 bg-base-100 hover:bg-base-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={isSelected}
                        onChange={() => setSelectedTeeExternalId(tee.externalId)}
                      />
                      <p className="font-semibold">
                        {tee.name} - {tee.yardage || "-"} {measurementLabel}
                      </p>
                      <p className="text-sm text-base-content/70">
                        Men: {formatRatingAndSlope(tee.mensCourseRating, tee.mensSlopeRating)} - Women:{" "}
                        {formatRatingAndSlope(tee.womensCourseRating, tee.womensSlopeRating)}
                      </p>
                    </label>
                  )
                })}
              </fieldset>

              <div className="card-actions justify-between items-center">
                <Link href="/rounds/new/course-select" className="link text-base-content/70 hover:text-base-content">
                  Back
                </Link>
                <button type="submit" disabled={!canStartRound} className="btn btn-primary rounded-none">
                  Start Round
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}

function formatRatingAndSlope(rating, slope) {
  if (!rating && !slope) {
    return "-"
  }
  return [rating, slope].filter(Boolean).join(" / ")
}

function loadPlayedOn() {
  if (typeof window === "undefined") {
    return ""
  }

  return window.sessionStorage.getItem(PLAYED_ON_STORAGE_KEY) || ""
}
