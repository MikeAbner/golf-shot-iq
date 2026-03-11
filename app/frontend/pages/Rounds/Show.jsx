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
  const showShotReorderControls = false

  const { round } = usePage().props
  const roundTitle = round.courseName || "Round Entry"

  const [holes, setHoles] = useState(Array.isArray(round.holes) ? round.holes : [])
  const [isAddingHole, setIsAddingHole] = useState(false)
  const [holeErrorMessage, setHoleErrorMessage] = useState("")

  const [showHoleTypePrompt, setShowHoleTypePrompt] = useState(false)
  const [holesPlayedType, setHolesPlayedType] = useState("")

  const [activeShotHoleNumber, setActiveShotHoleNumber] = useState(null)
  const [editingShotId, setEditingShotId] = useState(null)
  const [quickEditStep, setQuickEditStep] = useState(null)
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
  const [isSavingShot, setIsSavingShot] = useState(false)
  const [deletingShotId, setDeletingShotId] = useState(null)
  const [isReorderingShots, setIsReorderingShots] = useState(false)
  const isQuickEditMode = editingShotId !== null && quickEditStep !== null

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

  const selectedClub = useMemo(
    () => clubs.find((club) => String(club.id) === selectedClubId) || null,
    [clubs, selectedClubId]
  )
  const isPutterShot = selectedClub?.clubTypeName === "Putter"
  const fullSwingTypeId = useMemo(() => {
    const fullSwing = swingTypes.find((swingType) => swingType.name.toLowerCase() === "full")
    return fullSwing ? String(fullSwing.id) : ""
  }, [swingTypes])
  const visibleContactTypes = useMemo(() => {
    if (!isPutterShot) {
      return contactTypes
    }

    const putterContactNames = [ "center", "heel", "toe" ]
    return contactTypes.filter((contactType) => putterContactNames.includes(contactType.name.toLowerCase()))
  }, [contactTypes, isPutterShot])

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
      measurementType: payload.data.measurementType,
      shots: []
    }
  }

  async function openAddShotModal(holeNumber, shot = null, options = {}) {
    const targetStep = options.quickEditStep || null

    setActiveShotHoleNumber(holeNumber)
    setEditingShotId(shot ? shot.id : null)
    setQuickEditStep(targetStep)
    setShotModalStep(targetStep || 1)
    setSelectedLieTypeId(shot?.lieTypeId ? String(shot.lieTypeId) : "")
    setSelectedClubId(shot?.clubId ? String(shot.clubId) : "")
    setSelectedSwingTypeId(shot?.swingTypeId ? String(shot.swingTypeId) : "")
    setSelectedContactTypeId(shot?.contactTypeId ? String(shot.contactTypeId) : "")
    setSelectedLaunchDirectionId(shot?.launchDirectionId ? String(shot.launchDirectionId) : "")
    setSelectedBallFlightId(shot?.ballFlightId ? String(shot.ballFlightId) : "")
    setSelectedShotOutcomeId(shot?.shotOutcomeId ? String(shot.shotOutcomeId) : "")
    setSelectedShotResultId(shot?.shotResultId ? String(shot.shotResultId) : "")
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
    setEditingShotId(null)
    setQuickEditStep(null)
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

  async function saveShot(overrides = {}) {
    if (activeShotHoleNumber === null || isSavingShot) {
      return
    }

    setIsSavingShot(true)
    setShotErrorMessage("")

    try {
      const csrfToken = document.querySelector("meta[name='csrf-token']")?.getAttribute("content") || ""
      const isEditingShot = editingShotId !== null
      const endpointPath = isEditingShot
        ? `/rounds/${encodeURIComponent(round.externalId)}/shots/${encodeURIComponent(editingShotId)}`
        : `/rounds/${encodeURIComponent(round.externalId)}/shots`
      const response = await fetch(endpointPath, {
        method: isEditingShot ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-CSRF-Token": csrfToken
        },
        body: JSON.stringify({
          hole_number: activeShotHoleNumber,
          lie_type_id: overrides.lie_type_id || selectedLieTypeId,
          club_id: overrides.club_id || selectedClubId,
          swing_type_id: overrides.swing_type_id || selectedSwingTypeId || (isPutterShot ? fullSwingTypeId : ""),
          contact_type_id: overrides.contact_type_id || selectedContactTypeId,
          launch_direction_id: overrides.launch_direction_id || selectedLaunchDirectionId,
          ball_flight_id: overrides.ball_flight_id || selectedBallFlightId,
          shot_outcome_id: overrides.shot_outcome_id || selectedShotOutcomeId,
          shot_result_id: overrides.shot_result_id || selectedShotResultId
        })
      })

      if (!response.ok) {
        throw new Error("Could not save shot.")
      }

      const payload = await response.json()
      if (payload.status !== "success" || !payload.data?.shot) {
        throw new Error("Could not save shot.")
      }

      const savedShot = payload.data.shot

      setHoles((currentHoles) =>
        currentHoles.map((hole) => {
          if (hole.number !== activeShotHoleNumber) {
            return hole
          }

          const existingShots = Array.isArray(hole.shots) ? hole.shots : []

          return {
            ...hole,
            shots: editingShotId === null
              ? [ ...existingShots, savedShot ]
              : existingShots.map((existingShot) => (existingShot.id === savedShot.id ? savedShot : existingShot))
          }
        })
      )
      closeAddShotModal()
    } catch {
      setShotErrorMessage("Could not save shot. Please try again.")
    } finally {
      setIsSavingShot(false)
    }
  }

  function isPutterShotEntry(shot) {
    const clubLabel = shot.clubName ? shot.clubName.toLowerCase() : ""
    return clubLabel === "p" || clubLabel === "putter"
  }

  function shotAttributes(shot) {
    const putterShot = isPutterShotEntry(shot)
    const attributes = [
      { key: "lie", value: shot.lieTypeName, step: 1 },
      { key: "club", value: shot.clubName, step: 2 },
      { key: "swing", value: putterShot ? null : shot.swingTypeName, step: 3 },
      { key: "contact", value: shot.contactTypeName, step: 4 },
      { key: "launch", value: shot.launchDirectionName, step: 5 },
      { key: "ball-flight", value: putterShot ? null : shot.ballFlightName, step: 6 },
      { key: "outcome", value: shot.shotOutcomeName, step: 7 },
      { key: "result", value: shot.shotResultName, step: 8 }
    ]

    return attributes.filter((attribute) => typeof attribute.value === "string" && attribute.value.length > 0)
  }

  function canSaveCurrentStep() {
    if (shotModalStep === 1) {
      return selectedLieTypeId.length > 0
    }

    if (shotModalStep === 2) {
      return selectedClubId.length > 0
    }

    if (shotModalStep === 3) {
      return selectedSwingTypeId.length > 0
    }

    if (shotModalStep === 4) {
      return selectedContactTypeId.length > 0
    }

    if (shotModalStep === 5) {
      return selectedLaunchDirectionId.length > 0
    }

    if (shotModalStep === 6) {
      return selectedBallFlightId.length > 0
    }

    if (shotModalStep === 7) {
      return selectedShotOutcomeId.length > 0
    }

    if (shotModalStep === 8) {
      return selectedShotResultId.length > 0
    }

    return false
  }

  async function deleteShot(holeNumber, shotId) {
    if (isSavingShot || deletingShotId !== null || isReorderingShots) {
      return
    }

    const shouldDelete = window.confirm("Delete this shot?")
    if (!shouldDelete) {
      return
    }

    setDeletingShotId(shotId)

    try {
      setHoleErrorMessage("")
      const csrfToken = document.querySelector("meta[name='csrf-token']")?.getAttribute("content") || ""
      const response = await fetch(`/rounds/${encodeURIComponent(round.externalId)}/shots/${encodeURIComponent(shotId)}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          "X-CSRF-Token": csrfToken
        }
      })

      if (!response.ok) {
        throw new Error("Could not delete shot.")
      }

      const payload = await response.json()
      if (payload.status !== "success") {
        throw new Error("Could not delete shot.")
      }

      setHoles((currentHoles) =>
        currentHoles.map((hole) => {
          if (hole.number !== holeNumber) {
            return hole
          }

          const remainingShots = (Array.isArray(hole.shots) ? hole.shots : []).filter((shot) => shot.id !== shotId)
          const renumberedShots = remainingShots.map((shot, index) => ({ ...shot, shotNumber: index + 1 }))
          return { ...hole, shots: renumberedShots }
        })
      )
    } catch {
      setHoleErrorMessage("Could not delete shot. Please try again.")
    } finally {
      setDeletingShotId(null)
    }
  }

  function moveShotInList(currentShots, fromIndex, toIndex) {
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= currentShots.length || toIndex >= currentShots.length || fromIndex === toIndex) {
      return currentShots
    }

    const nextShots = [ ...currentShots ]
    const [movedShot] = nextShots.splice(fromIndex, 1)
    nextShots.splice(toIndex, 0, movedShot)

    return nextShots.map((shot, index) => ({ ...shot, shotNumber: index + 1 }))
  }

  async function persistShotOrder(holeNumber, shotIds) {
    const csrfToken = document.querySelector("meta[name='csrf-token']")?.getAttribute("content") || ""
    const response = await fetch(`/rounds/${encodeURIComponent(round.externalId)}/shot-order`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-CSRF-Token": csrfToken
      },
      body: JSON.stringify({
        hole_number: holeNumber,
        shot_ids: shotIds
      })
    })

    if (!response.ok) {
      throw new Error("Could not reorder shots.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not reorder shots.")
    }
  }

  async function moveShot(holeNumber, shotId, direction) {
    if (isReorderingShots || isSavingShot || deletingShotId !== null) {
      return
    }

    let previousShotsForHole = []
    let reorderedShotIds = []

    setHoles((currentHoles) =>
      currentHoles.map((hole) => {
        if (hole.number !== holeNumber) {
          return hole
        }

        const shots = Array.isArray(hole.shots) ? hole.shots : []
        previousShotsForHole = shots

        const fromIndex = shots.findIndex((shot) => shot.id === shotId)
        if (fromIndex === -1) {
          return hole
        }

        const toIndex = direction === "up" ? fromIndex - 1 : fromIndex + 1
        const reorderedShots = moveShotInList(shots, fromIndex, toIndex)
        reorderedShotIds = reorderedShots.map((shot) => shot.id)

        return {
          ...hole,
          shots: reorderedShots
        }
      })
    )

    if (reorderedShotIds.length === 0 || reorderedShotIds.join("-") === previousShotsForHole.map((shot) => shot.id).join("-")) {
      return
    }

    setIsReorderingShots(true)
    setHoleErrorMessage("")

    try {
      await persistShotOrder(holeNumber, reorderedShotIds)
    } catch {
      setHoles((currentHoles) =>
        currentHoles.map((hole) => {
          if (hole.number !== holeNumber) {
            return hole
          }

          return { ...hole, shots: previousShotsForHole }
        })
      )
      setHoleErrorMessage("Could not reorder shots. Please try again.")
    } finally {
      setIsReorderingShots(false)
    }
  }

  function handleStepBack() {
    if (isSavingShot) {
      return
    }

    if (shotModalStep === 1) {
      closeAddShotModal()
      return
    }

    if (isPutterShot && shotModalStep === 4) {
      setShotModalStep(2)
      return
    }

    if (isPutterShot && shotModalStep === 7) {
      setShotModalStep(5)
      return
    }

    if (isPutterShot && shotModalStep === 8) {
      setShotModalStep(7)
      return
    }

    setShotModalStep((currentStep) => currentStep - 1)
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
                    Hole {hole.number} - Par {hole.par || "-"} - {hole.yardage || "-"} {measurementLabel} - Score {Array.isArray(hole.shots) ? hole.shots.length : 0}
                  </h2>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">Shots</h3>
                      {isReorderingShots ? (
                        <span className="inline-flex items-center gap-1 text-xs text-base-content/70">
                          <span className="loading loading-spinner loading-xs" aria-hidden="true" />
                          Saving order...
                        </span>
                      ) : null}
                    </div>
                    {Array.isArray(hole.shots) && hole.shots.length > 0 ? (
                      <div className="space-y-2">
                        {hole.shots.map((shot, index) => (
                          <article key={shot.id} className="border border-base-content/15 p-3">
                            <header className="flex items-center justify-between gap-3">
                              <h4 className="font-semibold">Shot {shot.shotNumber}</h4>
                              <div className="flex items-center gap-1">
                                {showShotReorderControls && index > 0 ? (
                                  <button
                                    type="button"
                                    className="link text-xs text-base-content/70 hover:text-base-content"
                                    onClick={() => moveShot(hole.number, shot.id, "up")}
                                    disabled={isSavingShot || deletingShotId !== null || isReorderingShots}
                                  >
                                    Move Up
                                  </button>
                                ) : null}
                                {showShotReorderControls && index < hole.shots.length - 1 ? (
                                  <button
                                    type="button"
                                    className="link text-xs text-base-content/70 hover:text-base-content"
                                    onClick={() => moveShot(hole.number, shot.id, "down")}
                                    disabled={isSavingShot || deletingShotId !== null || isReorderingShots}
                                  >
                                    Move Down
                                  </button>
                                ) : null}
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-xs rounded-none px-2"
                                  onClick={() => deleteShot(hole.number, shot.id)}
                                  disabled={deletingShotId !== null || isSavingShot || isReorderingShots}
                                  aria-label="Delete shot"
                                  title="Delete shot"
                                >
                                  {deletingShotId === shot.id ? "..." : "X"}
                                </button>
                              </div>
                            </header>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-base-content/80">
                              {shotAttributes(shot).map((attribute, index, attributes) => (
                                <span key={`${shot.id}-${attribute.key}`} className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    className="link text-base-content/80 hover:text-base-content"
                                    onClick={() => openAddShotModal(hole.number, shot, { quickEditStep: attribute.step })}
                                    disabled={isSavingShot}
                                  >
                                    {attribute.value}
                                  </button>
                                  {index < attributes.length - 1 ? <span className="text-base-content/40">-</span> : null}
                                </span>
                              ))}
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-base-content/70">No shots added yet.</p>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary rounded-none"
                      onClick={() => openAddShotModal(hole.number)}
                      disabled={isSavingShot}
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
              <h2 className="text-xl font-semibold">{editingShotId ? "Edit Shot" : "Add Shot"} - Hole {activeShotHoleNumber}</h2>
              <button type="button" className="btn btn-ghost btn-sm rounded-none" onClick={closeAddShotModal} disabled={isSavingShot}>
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
                            onChange={(event) => {
                              setSelectedLieTypeId(event.target.value)
                              if (!isQuickEditMode) {
                                setShotModalStep(2)
                              }
                            }}
                          />
                          <p className="font-semibold">{lieType.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions justify-end">
                      {isQuickEditMode ? (
                        <button type="button" className="btn btn-primary rounded-none" onClick={() => saveShot()} disabled={!canSaveCurrentStep() || isSavingShot}>
                          {isSavingShot ? "Saving..." : "Save"}
                        </button>
                      ) : (
                        <button type="button" className="link text-base-content/70 hover:text-base-content" onClick={handleStepBack} disabled={isSavingShot}>
                          Back
                        </button>
                      )}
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
                                    onChange={(event) => {
                                      const selectedId = event.target.value
                                      const selectedClubOption = clubs.find((clubOption) => String(clubOption.id) === selectedId)
                                      const selectedIsPutter = selectedClubOption?.clubTypeName === "Putter"

                                      setSelectedClubId(selectedId)
                                      if (selectedIsPutter) {
                                        setSelectedSwingTypeId(fullSwingTypeId)
                                        setSelectedBallFlightId("")
                                        if (!isQuickEditMode) {
                                          setShotModalStep(4)
                                        }
                                      } else {
                                        setSelectedSwingTypeId("")
                                        if (!isQuickEditMode) {
                                          setShotModalStep(3)
                                        }
                                      }
                                    }}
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
                      {isQuickEditMode ? (
                        <button type="button" className="btn btn-primary rounded-none" onClick={() => saveShot()} disabled={!canSaveCurrentStep() || isSavingShot}>
                          {isSavingShot ? "Saving..." : "Save"}
                        </button>
                      ) : (
                        <button type="button" className="link text-base-content/70 hover:text-base-content" onClick={handleStepBack} disabled={isSavingShot}>
                          Back
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {shotModalStep === 3 && !isPutterShot && (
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
                            onChange={(event) => {
                              setSelectedSwingTypeId(event.target.value)
                              if (!isQuickEditMode) {
                                setShotModalStep(4)
                              }
                            }}
                          />
                          <p className="font-semibold">{swingType.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      {isQuickEditMode ? (
                        <button type="button" className="btn btn-primary rounded-none" onClick={() => saveShot()} disabled={!canSaveCurrentStep() || isSavingShot}>
                          {isSavingShot ? "Saving..." : "Save"}
                        </button>
                      ) : (
                        <button type="button" className="link text-base-content/70 hover:text-base-content" onClick={handleStepBack} disabled={isSavingShot}>
                          Back
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {shotModalStep === 4 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Where on the clubface did you strike the ball?</h3>
                    <fieldset className="space-y-3">
                      {visibleContactTypes.map((contactType) => (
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
                            onChange={(event) => {
                              setSelectedContactTypeId(event.target.value)
                              if (!isQuickEditMode) {
                                setShotModalStep(5)
                              }
                            }}
                          />
                          <p className="font-semibold">{contactType.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      {isQuickEditMode ? (
                        <button type="button" className="btn btn-primary rounded-none" onClick={() => saveShot()} disabled={!canSaveCurrentStep() || isSavingShot}>
                          {isSavingShot ? "Saving..." : "Save"}
                        </button>
                      ) : (
                        <button type="button" className="link text-base-content/70 hover:text-base-content" onClick={handleStepBack} disabled={isSavingShot}>
                          Back
                        </button>
                      )}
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
                            onChange={(event) => {
                              setSelectedLaunchDirectionId(event.target.value)
                              if (!isQuickEditMode) {
                                setShotModalStep(isPutterShot ? 7 : 6)
                              }
                            }}
                          />
                          <p className="font-semibold">{launchDirection.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      {isQuickEditMode ? (
                        <button type="button" className="btn btn-primary rounded-none" onClick={() => saveShot()} disabled={!canSaveCurrentStep() || isSavingShot}>
                          {isSavingShot ? "Saving..." : "Save"}
                        </button>
                      ) : (
                        <button type="button" className="link text-base-content/70 hover:text-base-content" onClick={handleStepBack} disabled={isSavingShot}>
                          Back
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {shotModalStep === 6 && !isPutterShot && (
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
                            onChange={(event) => {
                              setSelectedBallFlightId(event.target.value)
                              if (!isQuickEditMode) {
                                setShotModalStep(7)
                              }
                            }}
                          />
                          <p className="font-semibold">{ballFlight.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      {isQuickEditMode ? (
                        <button type="button" className="btn btn-primary rounded-none" onClick={() => saveShot()} disabled={!canSaveCurrentStep() || isSavingShot}>
                          {isSavingShot ? "Saving..." : "Save"}
                        </button>
                      ) : (
                        <button type="button" className="link text-base-content/70 hover:text-base-content" onClick={handleStepBack} disabled={isSavingShot}>
                          Back
                        </button>
                      )}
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
                            onChange={(event) => {
                              setSelectedShotOutcomeId(event.target.value)
                              if (!isQuickEditMode) {
                                setShotModalStep(8)
                              }
                            }}
                          />
                          <p className="font-semibold">{shotOutcome.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      {isQuickEditMode ? (
                        <button type="button" className="btn btn-primary rounded-none" onClick={() => saveShot()} disabled={!canSaveCurrentStep() || isSavingShot}>
                          {isSavingShot ? "Saving..." : "Save"}
                        </button>
                      ) : (
                        <button type="button" className="link text-base-content/70 hover:text-base-content" onClick={handleStepBack} disabled={isSavingShot}>
                          Back
                        </button>
                      )}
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
                            onChange={(event) => {
                              const selectedValue = event.target.value
                              setSelectedShotResultId(selectedValue)
                              if (isQuickEditMode) {
                                return
                              }

                              saveShot({ shot_result_id: selectedValue })
                            }}
                          />
                          <p className="font-semibold">{shotResult.name}</p>
                        </label>
                      ))}
                    </fieldset>
                    <div className="card-actions items-center justify-between">
                      {isQuickEditMode ? (
                        <button type="button" className="btn btn-primary rounded-none" onClick={() => saveShot()} disabled={!canSaveCurrentStep() || isSavingShot}>
                          {isSavingShot ? "Saving..." : "Save"}
                        </button>
                      ) : (
                        <button type="button" className="link text-base-content/70 hover:text-base-content" onClick={handleStepBack} disabled={isSavingShot}>
                          Back
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="modal-backdrop">
            <button type="button" onClick={closeAddShotModal} disabled={isSavingShot}>
              close
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
