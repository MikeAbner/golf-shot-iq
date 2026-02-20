import { Head, Link, router } from "@inertiajs/react"
import { useEffect, useMemo, useState } from "react"
import AppNavbar from "../../components/AppNavbar"

const STEP_DATE_SELECT = "date-select"
const STEP_COURSE_SEARCH = "course-search"
const STEP_COURSE_SELECT = "course-select"
const STEP_TEE_SELECT = "tee-select"
const VALID_STEPS = [STEP_DATE_SELECT, STEP_COURSE_SEARCH, STEP_COURSE_SELECT, STEP_TEE_SELECT]
const STEP_TO_PATH = {
  [STEP_DATE_SELECT]: "/rounds/new/date-select",
  [STEP_COURSE_SEARCH]: "/rounds/new/course-search",
  [STEP_COURSE_SELECT]: "/rounds/new/course-select",
  [STEP_TEE_SELECT]: "/rounds/new/tee-select"
}

export default function NewRound() {
  const [step, setStep] = useState(loadStepFromUrl)
  const [playedOn, setPlayedOn] = useState("")
  const [query, setQuery] = useState("")
  const [courses, setCourses] = useState([])
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [tees, setTees] = useState([])
  const [selectedTeeExternalId, setSelectedTeeExternalId] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [isSearchingCourses, setIsSearchingCourses] = useState(false)
  const [isLoadingTees, setIsLoadingTees] = useState(false)

  const canContinueFromDate = playedOn.length > 0
  const canSearchCourses = query.trim().length > 0
  const canStartRound = selectedCourse && selectedTeeExternalId.length > 0

  const measurementLabel = useMemo(() => {
    if (!selectedCourse) {
      return "Yards"
    }

    return selectedCourse.measurementType === "meters" ? "Meters" : "Yards"
  }, [selectedCourse])

  useEffect(() => {
    if (typeof window === "undefined") {
      return
    }

    const handlePopState = () => {
      setStep(loadStepFromUrl())
    }

    window.history.replaceState({ step }, "", buildStepUrl(step))
    window.addEventListener("popstate", handlePopState)

    return () => {
      window.removeEventListener("popstate", handlePopState)
    }
  }, [])

  useEffect(() => {
    if (typeof window === "undefined") {
      return
    }

    if (step === STEP_TEE_SELECT && !selectedCourse) {
      updateStep(STEP_COURSE_SELECT, true)
    }
  }, [step, selectedCourse])

  const updateStep = (nextStep, replaceHistory = false) => {
    setStep(nextStep)

    if (typeof window === "undefined") {
      return
    }

    const historyMethod = replaceHistory ? "replaceState" : "pushState"
    window.history[historyMethod]({ step: nextStep }, "", buildStepUrl(nextStep))
  }

  const handleDateSubmit = (event) => {
    event.preventDefault()

    if (!canContinueFromDate) {
      return
    }

    setErrorMessage("")
    updateStep(STEP_COURSE_SEARCH)
  }

  const handleCourseSearch = async (event) => {
    event.preventDefault()

    if (!canSearchCourses || isSearchingCourses) {
      return
    }

    setErrorMessage("")
    setIsSearchingCourses(true)

    try {
      const response = await fetch(`/rounds/new/course-select?query=${encodeURIComponent(query.trim())}`, {
        headers: {
          Accept: "application/json"
        }
      })

      if (!response.ok) {
        throw new Error("Could not search courses.")
      }

      const payload = await response.json()
      if (payload.status !== "success") {
        throw new Error("Could not search courses.")
      }

      setCourses(Array.isArray(payload.data?.courses) ? payload.data.courses : [])
      setSelectedCourse(null)
      setTees([])
      setSelectedTeeExternalId("")
      updateStep(STEP_COURSE_SELECT)
    } catch {
      setErrorMessage("There was a problem loading courses. Please try again.")
    } finally {
      setIsSearchingCourses(false)
    }
  }

  const handleSelectCourse = async (course) => {
    if (isLoadingTees) {
      return
    }

    setErrorMessage("")
    setIsLoadingTees(true)

    try {
      const response = await fetch(`/rounds/new/tee-select?course_external_id=${encodeURIComponent(course.externalId)}`, {
        headers: {
          Accept: "application/json"
        }
      })

      if (!response.ok) {
        throw new Error("Could not load tee boxes.")
      }

      const payload = await response.json()
      if (payload.status !== "success") {
        throw new Error("Could not load tee boxes.")
      }

      setSelectedCourse(payload.data.course)
      setTees(Array.isArray(payload.data?.tees) ? payload.data.tees : [])
      setSelectedTeeExternalId("")
      updateStep(STEP_TEE_SELECT)
    } catch {
      setErrorMessage("There was a problem loading tee boxes. Please try again.")
    } finally {
      setIsLoadingTees(false)
    }
  }

  const handleStartRound = (event) => {
    event.preventDefault()

    if (!canStartRound) {
      return
    }

    router.post("/rounds", {
      course_external_id: selectedCourse.externalId,
      tee_external_id: selectedTeeExternalId,
      played_on: playedOn
    })
  }

  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title="Add Round" />
      <AppNavbar signedIn />

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="card w-full max-w-md rounded-none bg-base-100 shadow-sm">
          <div className="card-body gap-4">
            {errorMessage ? <p className="text-sm text-error">{errorMessage}</p> : null}

            {step === STEP_DATE_SELECT ? (
              <>
                <h1 className="card-title text-2xl">When did you play?</h1>
                <form onSubmit={handleDateSubmit} className="space-y-0.5">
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
                    <button type="submit" disabled={!canContinueFromDate} className="btn btn-primary rounded-none">
                      Continue
                    </button>
                  </div>
                </form>
              </>
            ) : null}

            {step === STEP_COURSE_SEARCH ? (
              <>
                <h1 className="card-title text-2xl">What course did you play?</h1>
                <form onSubmit={handleCourseSearch} className="space-y-0.5">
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
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      className="input w-full rounded-none border border-base-content/25 text-base-content placeholder:text-neutral/90 focus:border-primary focus:outline-none"
                      placeholder="Type a course name"
                    />
                  </fieldset>

                  <div className="card-actions justify-between items-center">
                    <button type="button" onClick={() => updateStep(STEP_DATE_SELECT)} className="link text-base-content/70 hover:text-base-content">
                      Back
                    </button>
                    <button type="submit" disabled={!canSearchCourses || isSearchingCourses} className="btn btn-primary rounded-none">
                      {isSearchingCourses ? "Searching..." : "Search"}
                    </button>
                  </div>
                </form>
              </>
            ) : null}

            {step === STEP_COURSE_SELECT ? (
              <>
                <h1 className="card-title mt-2 text-2xl">What course did you play?</h1>

                {courses.length === 0 ? (
                  <p className="text-sm text-base-content/70">No courses matched "{query.trim()}".</p>
                ) : (
                  <ul className="max-h-96 space-y-3 overflow-y-auto">
                    {courses.map((course) => (
                      <li key={course.externalId} className="border border-base-300 p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-semibold">{course.name}</p>
                            <p className="text-sm text-base-content/70">{[course.city, course.state].filter(Boolean).join(", ")}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSelectCourse(course)}
                            disabled={isLoadingTees}
                            className="btn btn-outline btn-primary rounded-none"
                          >
                            {isLoadingTees ? "Loading..." : "Select Course"}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="card-actions justify-start">
                  <button type="button" onClick={() => updateStep(STEP_COURSE_SEARCH)} className="link text-base-content/70 hover:text-base-content">
                    Search Again
                  </button>
                </div>
              </>
            ) : null}

            {step === STEP_TEE_SELECT && selectedCourse ? (
              <>
                <h1 className="card-title text-2xl">What Tee Box did you play?</h1>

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
                    <button type="button" onClick={() => updateStep(STEP_COURSE_SELECT)} className="link text-base-content/70 hover:text-base-content">
                      Back
                    </button>
                    <button type="submit" disabled={!canStartRound} className="btn btn-primary rounded-none">
                      Start Round
                    </button>
                  </div>
                </form>
              </>
            ) : null}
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

function loadStepFromUrl() {
  if (typeof window === "undefined") {
    return STEP_DATE_SELECT
  }

  const currentPath = window.location.pathname
  const matchingStep = VALID_STEPS.find((step) => STEP_TO_PATH[step] === currentPath)
  if (matchingStep) {
    return matchingStep
  }

  return STEP_DATE_SELECT
}

function buildStepUrl(step) {
  return STEP_TO_PATH[step] || STEP_TO_PATH[STEP_DATE_SELECT]
}
