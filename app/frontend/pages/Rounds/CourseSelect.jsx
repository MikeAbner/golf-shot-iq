import { Head, Link, usePage } from "@inertiajs/react"
import { useEffect, useState } from "react"
import AppNavbar from "../../components/AppNavbar"

const COURSE_SEARCH_STORAGE_KEY = "new-round-course-search-results"

export default function CourseSelect() {
  const { searchQuery, courses } = usePage().props
  const [rememberedSearch, setRememberedSearch] = useState(loadRememberedSearch)
  const hasFreshResults = searchQuery.length > 0 || courses.length > 0

  useEffect(() => {
    if (hasFreshResults) {
      const nextRememberedSearch = { searchQuery, courses }
      setRememberedSearch(nextRememberedSearch)

      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(COURSE_SEARCH_STORAGE_KEY, JSON.stringify(nextRememberedSearch))
      }
    }
  }, [hasFreshResults, searchQuery, courses])

  const displayedSearchQuery = hasFreshResults ? searchQuery : rememberedSearch.searchQuery
  const displayedCourses = hasFreshResults ? courses : rememberedSearch.courses

  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title="Select Course" />
      <AppNavbar signedIn />

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="card w-full max-w-md rounded-none bg-base-100 shadow-sm">
          <div className="card-body gap-6">
            <div>
              <h1 className="card-title mt-2 text-2xl">What course did you play?</h1>
            </div>

            {displayedCourses.length === 0 ? (
              <p className="text-sm text-base-content/70">
                {displayedSearchQuery ? `No courses matched "${displayedSearchQuery}".` : "No courses found."}
              </p>
            ) : (
              <ul className="max-h-96 space-y-3 overflow-y-auto">
                {displayedCourses.map((course) => (
                  <li key={course.externalId} className="border border-base-300 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold">{course.name}</p>
                        <p className="text-sm text-base-content/70">{[course.city, course.state].filter(Boolean).join(", ")}</p>
                      </div>
                      <Link href={`/rounds/new/tee-select?course_external_id=${course.externalId}`} className="btn btn-outline btn-primary rounded-none">
                        Select Course
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="card-actions justify-start">
              <Link href="/rounds/new/course-search" className="link text-base-content/70 hover:text-base-content">
                Search Again
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

function loadRememberedSearch() {
  const emptySearch = { searchQuery: "", courses: [] }

  if (typeof window === "undefined") {
    return emptySearch
  }

  const storedValue = window.sessionStorage.getItem(COURSE_SEARCH_STORAGE_KEY)
  if (!storedValue) {
    return emptySearch
  }

  try {
    const parsedValue = JSON.parse(storedValue)
    if (!parsedValue || !Array.isArray(parsedValue.courses)) {
      return emptySearch
    }

    return {
      searchQuery: typeof parsedValue.searchQuery === "string" ? parsedValue.searchQuery : "",
      courses: parsedValue.courses
    }
  } catch {
    return emptySearch
  }
}
