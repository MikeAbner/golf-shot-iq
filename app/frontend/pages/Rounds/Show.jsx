import { Head, usePage } from "@inertiajs/react"
import { useMemo, useState } from "react"
import AppNavbar from "../../components/AppNavbar"

function formatPlayedOn(playedOn) {
  if (!playedOn) {
    return "Date not set"
  }

  const parsedDate = new Date(`${playedOn}T00:00:00`)
  if (Number.isNaN(parsedDate.getTime())) {
    return playedOn
  }

  return parsedDate.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  })
}

function startingHole(type) {
  if (type === "back9") {
    return 10
  }

  return 1
}

export default function RoundShow() {
  const { round } = usePage().props
  const roundTitle = round.courseName || "Round Entry"

  const [holes, setHoles] = useState([])
  const [isAddingHole, setIsAddingHole] = useState(false)
  const [holeErrorMessage, setHoleErrorMessage] = useState("")

  const [showHoleTypePrompt, setShowHoleTypePrompt] = useState(false)
  const [holesPlayedType, setHolesPlayedType] = useState("")

  const [activeShotHoleNumber, setActiveShotHoleNumber] = useState(null)
  const [shotModalStep, setShotModalStep] = useState(1)
  const [shotErrorMessage, setShotErrorMessage] = useState("")
  const [lieTypes, setLieTypes] = useState([])
  const [clubs, setClubs] = useState([])
  const [swingTypes, setSwingTypes] = useState([])
  const [contactTypes, setContactTypes] = useState([])
  const [launchDirections, setLaunchDirections] = useState([])
  const [ballFlights, setBallFlights] = useState([])
  const [shotOutcomes, setShotOutcomes] = useState([])
  const [shotResults, setShotResults] = useState([])
  const [selectedLieTypeId, setSelectedLieTypeId] = useState("")
  const [selectedClubId, setSelectedClubId] = useState("")
  const [selectedSwingTypeId, setSelectedSwingTypeId] = useState("")
  const [selectedContactTypeId, setSelectedContactTypeId] = useState("")
  const [selectedLaunchDirectionId, setSelectedLaunchDirectionId] = useState("")
  const [selectedBallFlightId, setSelectedBallFlightId] = useState("")
  const [selectedShotOutcomeId, setSelectedShotOutcomeId] = useState("")
  const [selectedShotResultId, setSelectedShotResultId] = useState("")
  const [isLoadingShotOptions, setIsLoadingShotOptions] = useState(false)

  const holeOptions = useMemo(() => {
    if (round.holeCount === 9) {
      return [
        { value: "front9", label: "Front 9" },
        { value: "other", label: "Other" }
      ]
    }

    return [
      { value: "full18", label: "Full 18" },
      { value: "front9", label: "Front 9" },
      { value: "back9", label: "Back 9" },
      { value: "other", label: "Other" }
    ]
  }, [round.holeCount])

  const clubGroups = useMemo(() => {
    const groups = [
      { key: "woods", label: "Woods", typeNames: [ "Driver", "Wood" ] },
      { key: "hybrids", label: "Hybrids", typeNames: [ "Hybrid" ] },
      { key: "irons", label: "Irons", typeNames: [ "Iron" ] },
      { key: "wedges", label: "Wedges", typeNames: [ "Wedge" ] },
      { key: "putter", label: "Putter", typeNames: [ "Putter" ] }
    ]

    return groups
      .map((group) => ({
        ...group,
        clubs: clubs.filter((club) => group.typeNames.includes(club.clubTypeName))
      }))
      .filter((group) => group.clubs.length > 0)
  }, [clubs])

  const maxCourseHoles = round.holeCount === 9 ? 9 : 18
  const showAddHoleButton = holes.length < maxCourseHoles && !showHoleTypePrompt

  async function handleAddHoleClick() {
    if (isAddingHole) {
      return
    }

    if (holes.length === 0) {
      setShowHoleTypePrompt(true)
      return
    }

    const nextHoleNumber = holes[holes.length - 1].number + 1
    await addHoleSection(nextHoleNumber)
  }

  async function handleSaveHoleType() {
    if (holesPlayedType.length === 0 || isAddingHole) {
      return
    }

    const firstHoleNumber = startingHole(holesPlayedType)
    const wasAdded = await addHoleSection(firstHoleNumber)
    if (wasAdded) {
      setShowHoleTypePrompt(false)
    }
  }

  async function addHoleSection(holeNumber) {
    setIsAddingHole(true)
    setHoleErrorMessage("")

    try {
      const holeDetails = await loadHoleDetails(holeNumber)
      setHoles((currentHoles) => [ ...currentHoles, holeDetails ])
      return true
    } catch {
      setHoleErrorMessage(`Could not load details for Hole ${holeNumber}.`)
      return false
    } finally {
      setIsAddingHole(false)
    }
  }

  async function loadHoleDetails(holeNumber) {
    const response = await fetch(`/rounds/${encodeURIComponent(round.externalId)}/hole-tee?hole_number=${holeNumber}`, {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load hole details.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load hole details.")
    }

    return {
      number: payload.data.holeNumber,
      par: payload.data.par,
      yardage: payload.data.yardage,
      measurementType: payload.data.measurementType
    }
  }

  async function openAddShotModal(holeNumber) {
    setActiveShotHoleNumber(holeNumber)
    setShotModalStep(1)
    setSelectedLieTypeId("")
    setSelectedClubId("")
    setSelectedSwingTypeId("")
    setSelectedContactTypeId("")
    setSelectedLaunchDirectionId("")
    setSelectedBallFlightId("")
    setSelectedShotOutcomeId("")
    setSelectedShotResultId("")
    setShotErrorMessage("")
    setIsLoadingShotOptions(true)

    try {
      const [lieTypeOptions, clubOptions, swingTypeOptions, contactTypeOptions, launchDirectionOptions, ballFlightOptions, shotOutcomeOptions, shotResultOptions] = await Promise.all([
        loadLieTypes(),
        loadBagClubs(),
        loadSwingTypes(),
        loadContactTypes(),
        loadLaunchDirections(),
        loadBallFlights(),
        loadShotOutcomes(),
        loadShotResults()
      ])
      setLieTypes(lieTypeOptions)
      setClubs(clubOptions)
      setSwingTypes(swingTypeOptions)
      setContactTypes(contactTypeOptions)
      setLaunchDirections(launchDirectionOptions)
      setBallFlights(ballFlightOptions)
      setShotOutcomes(shotOutcomeOptions)
      setShotResults(shotResultOptions)
    } catch {
      setShotErrorMessage("Could not load shot options. Please try again.")
    } finally {
      setIsLoadingShotOptions(false)
    }
  }

  function closeAddShotModal() {
    setActiveShotHoleNumber(null)
    setShotModalStep(1)
    setShotErrorMessage("")
  }

  async function loadLieTypes() {
    const response = await fetch("/lie-types", {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load lie types.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load lie types.")
    }

    return Array.isArray(payload.data?.lieTypes) ? payload.data.lieTypes : []
  }

  async function loadBagClubs() {
    const response = await fetch(`/rounds/${encodeURIComponent(round.externalId)}/bag-clubs`, {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load bag clubs.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load bag clubs.")
    }

    return Array.isArray(payload.data?.clubs) ? payload.data.clubs : []
  }

  async function loadSwingTypes() {
    const response = await fetch("/swing-types", {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load swing types.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load swing types.")
    }

    return Array.isArray(payload.data?.swingTypes) ? payload.data.swingTypes : []
  }

  async function loadContactTypes() {
    const response = await fetch("/contact-types", {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load contact types.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load contact types.")
    }

    return Array.isArray(payload.data?.contactTypes) ? payload.data.contactTypes : []
  }

  async function loadLaunchDirections() {
    const response = await fetch("/launch-directions", {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load launch directions.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load launch directions.")
    }

    return Array.isArray(payload.data?.launchDirections) ? payload.data.launchDirections : []
  }

  async function loadBallFlights() {
    const response = await fetch("/ball-flights", {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load ball flights.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load ball flights.")
    }

    return Array.isArray(payload.data?.ballFlights) ? payload.data.ballFlights : []
  }

  async function loadShotOutcomes() {
    const response = await fetch("/shot-outcomes", {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load shot outcomes.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load shot outcomes.")
    }

    return Array.isArray(payload.data?.shotOutcomes) ? payload.data.shotOutcomes : []
  }

  async function loadShotResults() {
    const response = await fetch("/shot-results", {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load shot results.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load shot results.")
    }

    return Array.isArray(payload.data?.shotResults) ? payload.data.shotResults : []
  }

  function handleShotModalNext() {
    if (shotModalStep === 1) {
      setShotModalStep(2)
      return
    }

    if (shotModalStep === 2) {
      setShotModalStep(3)
      return
    }

    if (shotModalStep === 3) {
      setShotModalStep(4)
      return
    }

    if (shotModalStep === 4) {
      setShotModalStep(5)
      return
    }

    if (shotModalStep === 5) {
      setShotModalStep(6)
      return
    }

    if (shotModalStep === 6) {
      setShotModalStep(7)
      return
    }

    if (shotModalStep === 7) {
      setShotModalStep(8)
      return
    }

    closeAddShotModal()
  }

  return (
    <main className="flex min-h-screen flex-col bg-base-200">
      <Head title={roundTitle} />
      <AppNavbar signedIn />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
        <section className="card h-fit w-full rounded-none bg-base-100 shadow-sm">
          <div className="card-body gap-2">
            <h1 className="card-title text-2xl">{roundTitle}</h1>
            <p className="text-sm text-base-content/70">
              {formatPlayedOn(round.playedOn)} - {round.teeName} Tees
            </p>
          </div>
        </section>

        <div className="mt-4 w-full space-y-4">
          {holeErrorMessage ? <p className="text-sm text-error">{holeErrorMessage}</p> : null}

          {showHoleTypePrompt && (
            <section className="card rounded-none border border-base-content/15 bg-base-100">
              <div className="card-body gap-4">
                <h2 className="card-title text-xl">What holes did you play?</h2>
                <fieldset className="space-y-3">
                  {holeOptions.map((option) => (
                    <label
                      key={option.value}
                      className={`block cursor-pointer border p-4 transition-colors ${
                        holesPlayedType === option.value
                          ? "border-primary bg-base-200"
                          : "border-base-300 bg-base-100 hover:bg-base-200"
                      }`}
                    >
                      <input
                        type="radio"
                        name="holes_played_type"
                        className="sr-only"
                        value={option.value}
                        checked={holesPlayedType === option.value}
                        onChange={(event) => setHolesPlayedType(event.target.value)}
                      />
                      <p className="font-semibold">{option.label}</p>
                    </label>
                  ))}
                </fieldset>
                <div>
                  <button
                    type="button"
                    className="btn btn-primary rounded-none"
                    disabled={holesPlayedType.length === 0 || isAddingHole}
                    onClick={handleSaveHoleType}
                  >
                    {isAddingHole ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {holes.map((hole) => {
            const measurementLabel = hole.measurementType === "meters" ? "meters" : "yards"

            return (
              <section key={hole.number} className="card rounded-none border border-base-content/15 bg-base-100">
                <div className="card-body gap-4">
                  <h2 className="card-title text-2xl">
                    Hole {hole.number} - Par {hole.par || "-"} - {hole.yardage || "-"} {measurementLabel}
                  </h2>

                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold">Shots</h3>
                    <button
                      type="button"
                      className="btn btn-primary rounded-none"
                      onClick={() => openAddShotModal(hole.number)}
                    >
                      Add Shot
                    </button>
                  </div>
                </div>
              </section>
            )
          })}

          {showAddHoleButton && (
            <button
              type="button"
              className="btn btn-primary rounded-none"
              onClick={handleAddHoleClick}
              disabled={isAddingHole}
            >
              {isAddingHole ? "Adding..." : "Add Hole"}
            </button>
          )}
        </div>
      </div>

      {activeShotHoleNumber !== null && (
        <div className="modal modal-open" role="dialog" aria-modal="true">
          <div className="modal-box max-w-lg rounded-none">
            <div className="mb-4 flex items-start justify-between gap-3">
              <h2 className="text-xl font-semibold">Add Shot - Hole {activeShotHoleNumber}</h2>
              <button type="button" className="btn btn-ghost btn-sm rounded-none" onClick={closeAddShotModal}>
                X
              </button>
            </div>

            {shotErrorMessage ? <p className="mb-4 text-sm text-error">{shotErrorMessage}</p> : null}

            {isLoadingShotOptions ? (
              <p className="text-sm text-base-content/70">Loading options...</p>
            ) : (
              <>
                {shotModalStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">What was the lie?</h3>
                    <fieldset className="space-y-3">
                      {lieTypes.map((lieType) => (
                        <label
                          key={lieType.id}
                          className={`block cursor-pointer border p-4 transition-colors ${
                            selectedLieTypeId === String(lieType.id)
                              ? "border-primary bg-base-200"
                              : "border-base-300 bg-base-100 hover:bg-base-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="lie_type"
                            className="sr-only"
                            value={lieType.id}
                            checked={selectedLieTypeId === String(lieType.id)}
                            onChange={(event) => setSelectedLieTypeId(event.target.value)}
                          />
                          <p className="font-semibold">{lieType.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions justify-end">
                      <button
                        type="button"
                        className="btn btn-primary rounded-none"
                        disabled={selectedLieTypeId.length === 0}
                        onClick={handleShotModalNext}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {shotModalStep === 2 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">What club did you use</h3>
                    {clubs.length === 0 ? (
                      <p className="text-sm text-base-content/70">No clubs found in your default bag.</p>
                    ) : (
                      <fieldset className="space-y-4">
                        {clubGroups.map((group) => (
                          <div key={group.key} className="space-y-2">
                            <p className="text-sm font-semibold text-base-content/70">{group.label}</p>
                            <div className="flex flex-wrap gap-2">
                              {group.clubs.map((club) => (
                                <label
                                  key={club.id}
                                  className={`cursor-pointer border px-4 py-3 text-center transition-colors ${
                                    selectedClubId === String(club.id)
                                      ? "border-primary bg-base-200"
                                      : "border-base-300 bg-base-100 hover:bg-base-200"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name="club"
                                    className="sr-only"
                                    value={club.id}
                                    checked={selectedClubId === String(club.id)}
                                    onChange={(event) => setSelectedClubId(event.target.value)}
                                  />
                                  <p className="font-semibold">{club.shortName || club.name}</p>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </fieldset>
                    )}
                    <div className="card-actions items-center justify-between">
                      <button
                        type="button"
                        className="link text-base-content/70 hover:text-base-content"
                        onClick={() => setShotModalStep(1)}
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-none"
                        disabled={selectedClubId.length === 0}
                        onClick={handleShotModalNext}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {shotModalStep === 3 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">What type of swing did you make?</h3>
                    <fieldset className="space-y-3">
                      {swingTypes.map((swingType) => (
                        <label
                          key={swingType.id}
                          className={`block cursor-pointer border p-4 transition-colors ${
                            selectedSwingTypeId === String(swingType.id)
                              ? "border-primary bg-base-200"
                              : "border-base-300 bg-base-100 hover:bg-base-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="swing_type"
                            className="sr-only"
                            value={swingType.id}
                            checked={selectedSwingTypeId === String(swingType.id)}
                            onChange={(event) => setSelectedSwingTypeId(event.target.value)}
                          />
                          <p className="font-semibold">{swingType.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      <button
                        type="button"
                        className="link text-base-content/70 hover:text-base-content"
                        onClick={() => setShotModalStep(2)}
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-none"
                        disabled={selectedSwingTypeId.length === 0}
                        onClick={handleShotModalNext}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {shotModalStep === 4 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Where on the clubface did you strike the ball?</h3>
                    <fieldset className="space-y-3">
                      {contactTypes.map((contactType) => (
                        <label
                          key={contactType.id}
                          className={`block cursor-pointer border p-4 transition-colors ${
                            selectedContactTypeId === String(contactType.id)
                              ? "border-primary bg-base-200"
                              : "border-base-300 bg-base-100 hover:bg-base-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="contact_type"
                            className="sr-only"
                            value={contactType.id}
                            checked={selectedContactTypeId === String(contactType.id)}
                            onChange={(event) => setSelectedContactTypeId(event.target.value)}
                          />
                          <p className="font-semibold">{contactType.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      <button
                        type="button"
                        className="link text-base-content/70 hover:text-base-content"
                        onClick={() => setShotModalStep(3)}
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-none"
                        disabled={selectedContactTypeId.length === 0}
                        onClick={handleShotModalNext}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {shotModalStep === 5 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">What was the balls start direction?</h3>
                    <fieldset className="space-y-3">
                      {launchDirections.map((launchDirection) => (
                        <label
                          key={launchDirection.id}
                          className={`block cursor-pointer border p-4 transition-colors ${
                            selectedLaunchDirectionId === String(launchDirection.id)
                              ? "border-primary bg-base-200"
                              : "border-base-300 bg-base-100 hover:bg-base-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="launch_direction"
                            className="sr-only"
                            value={launchDirection.id}
                            checked={selectedLaunchDirectionId === String(launchDirection.id)}
                            onChange={(event) => setSelectedLaunchDirectionId(event.target.value)}
                          />
                          <p className="font-semibold">{launchDirection.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      <button
                        type="button"
                        className="link text-base-content/70 hover:text-base-content"
                        onClick={() => setShotModalStep(4)}
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-none"
                        disabled={selectedLaunchDirectionId.length === 0}
                        onClick={handleShotModalNext}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {shotModalStep === 6 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">What was the ball flight?</h3>
                    <fieldset className="space-y-3">
                      {ballFlights.map((ballFlight) => (
                        <label
                          key={ballFlight.id}
                          className={`block cursor-pointer border p-4 transition-colors ${
                            selectedBallFlightId === String(ballFlight.id)
                              ? "border-primary bg-base-200"
                              : "border-base-300 bg-base-100 hover:bg-base-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="ball_flight"
                            className="sr-only"
                            value={ballFlight.id}
                            checked={selectedBallFlightId === String(ballFlight.id)}
                            onChange={(event) => setSelectedBallFlightId(event.target.value)}
                          />
                          <p className="font-semibold">{ballFlight.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      <button
                        type="button"
                        className="link text-base-content/70 hover:text-base-content"
                        onClick={() => setShotModalStep(5)}
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-none"
                        disabled={selectedBallFlightId.length === 0}
                        onClick={handleShotModalNext}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {shotModalStep === 7 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">What was the shot outcome?</h3>
                    <fieldset className="space-y-3">
                      {shotOutcomes.map((shotOutcome) => (
                        <label
                          key={shotOutcome.id}
                          className={`block cursor-pointer border p-4 transition-colors ${
                            selectedShotOutcomeId === String(shotOutcome.id)
                              ? "border-primary bg-base-200"
                              : "border-base-300 bg-base-100 hover:bg-base-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="shot_outcome"
                            className="sr-only"
                            value={shotOutcome.id}
                            checked={selectedShotOutcomeId === String(shotOutcome.id)}
                            onChange={(event) => setSelectedShotOutcomeId(event.target.value)}
                          />
                          <p className="font-semibold">{shotOutcome.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      <button
                        type="button"
                        className="link text-base-content/70 hover:text-base-content"
                        onClick={() => setShotModalStep(6)}
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-none"
                        disabled={selectedShotOutcomeId.length === 0}
                        onClick={handleShotModalNext}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}

                {shotModalStep === 8 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">How would you rate this shot?</h3>
                    <fieldset className="space-y-3">
                      {shotResults.map((shotResult) => (
                        <label
                          key={shotResult.id}
                          className={`block cursor-pointer border p-4 transition-colors ${
                            selectedShotResultId === String(shotResult.id)
                              ? "border-primary bg-base-200"
                              : "border-base-300 bg-base-100 hover:bg-base-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="shot_result"
                            className="sr-only"
                            value={shotResult.id}
                            checked={selectedShotResultId === String(shotResult.id)}
                            onChange={(event) => setSelectedShotResultId(event.target.value)}
                          />
                          <p className="font-semibold">{shotResult.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      <button
                        type="button"
                        className="link text-base-content/70 hover:text-base-content"
                        onClick={() => setShotModalStep(7)}
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-none"
                        disabled={selectedShotResultId.length === 0}
                        onClick={handleShotModalNext}
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="modal-backdrop">
            <button type="button" onClick={closeAddShotModal}>
              close
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
