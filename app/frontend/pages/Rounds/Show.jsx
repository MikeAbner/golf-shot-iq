import { Head, usePage } from "@inertiajs/react"
import { useEffect, useMemo, useState } from "react"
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

function scorecardInitialValues(scorecardHoles, persistedHoles) {
  const initialValues = {}

  scorecardHoles.forEach((hole) => {
    const persistedHole = persistedHoles.find((persisted) => persisted.number === hole.number)
    const scoreFromShots = Array.isArray(persistedHole?.shots) ? persistedHole.shots.length : 0
    const score = hole.score || scoreFromShots
    initialValues[String(hole.number)] = score > 0 ? String(score) : ""
  })

  return initialValues
}

function positiveScoreHoleNumbers(scorecardScores) {
  return Object.entries(scorecardScores)
    .filter(([, score]) => {
      if (!score) {
        return false
      }

      const parsedScore = Number.parseInt(score, 10)
      return Number.isInteger(parsedScore) && parsedScore > 0
    })
    .map(([holeNumber]) => Number.parseInt(holeNumber, 10))
    .sort((a, b) => a - b)
}

function splitNine(scorecardHoles) {
  return {
    frontNine: scorecardHoles.filter((hole) => hole.number <= 9),
    backNine: scorecardHoles.filter((hole) => hole.number >= 10 && hole.number <= 18)
  }
}

function totalFor(holes, key) {
  return holes.reduce((sum, hole) => {
    const value = hole[key]
    if (typeof value !== "number") {
      return sum
    }

    return sum + value
  }, 0)
}

function scoreDeltaLabel(score, par) {
  const delta = score - par
  if (delta > 0) {
    return `+${delta}`
  }

  if (delta < 0) {
    return `${delta}`
  }

  return "E"
}

export default function RoundShow() {
  const showShotReorderControls = false

  const { round } = usePage().props
  const roundTitle = round.courseName || "Round Entry"
  const initialHoles = Array.isArray(round.holes) ? round.holes : []
  const scorecardHoles = Array.isArray(round.scorecardHoles) ? round.scorecardHoles : []
  const [holes, setHoles] = useState(initialHoles)
  const [scorecardScores, setScorecardScores] = useState(scorecardInitialValues(scorecardHoles, initialHoles))
  const [isApplyingScorecard, setIsApplyingScorecard] = useState(false)
  const [hasAppliedScorecard, setHasAppliedScorecard] = useState(initialHoles.length > 0)
  const [holeErrorMessage, setHoleErrorMessage] = useState("")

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
  const [mentalFocuses, setMentalFocuses] = useState([])
  const [selectedLieTypeId, setSelectedLieTypeId] = useState("")
  const [selectedClubId, setSelectedClubId] = useState("")
  const [selectedSwingTypeId, setSelectedSwingTypeId] = useState("")
  const [selectedContactTypeId, setSelectedContactTypeId] = useState("")
  const [selectedLaunchDirectionId, setSelectedLaunchDirectionId] = useState("")
  const [selectedBallFlightId, setSelectedBallFlightId] = useState("")
  const [selectedShotOutcomeId, setSelectedShotOutcomeId] = useState("")
  const [selectedShotResultId, setSelectedShotResultId] = useState("")
  const [selectedMentalFocusId, setSelectedMentalFocusId] = useState("")
  const [isLoadingShotOptions, setIsLoadingShotOptions] = useState(false)
  const [isSavingShot, setIsSavingShot] = useState(false)
  const [allowScoreIncrease, setAllowScoreIncrease] = useState(false)
  const [deletingShotId, setDeletingShotId] = useState(null)
  const [isReorderingShots, setIsReorderingShots] = useState(false)
  const isQuickEditMode = editingShotId !== null && quickEditStep !== null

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
  const selectedLieType = useMemo(
    () => lieTypes.find((lieType) => String(lieType.id) === selectedLieTypeId) || null,
    [lieTypes, selectedLieTypeId]
  )
  const visibleSwingTypes = useMemo(() => {
    const isTeeLie = selectedLieType?.name?.toLowerCase() === "tee"
    if (!isTeeLie) {
      return swingTypes
    }

    const teeSwingTypeNames = [ "full", "partial", "other" ]
    return swingTypes.filter((swingType) => teeSwingTypeNames.includes(swingType.name.toLowerCase()))
  }, [selectedLieType, swingTypes])
  const visibleContactTypes = useMemo(() => {
    if (!isPutterShot) {
      return contactTypes
    }

    const putterContactNames = [ "center", "heel", "toe" ]
    return contactTypes.filter((contactType) => putterContactNames.includes(contactType.name.toLowerCase()))
  }, [contactTypes, isPutterShot])
  const { frontNine, backNine } = useMemo(() => splitNine(scorecardHoles), [scorecardHoles])
  const selectedHoleNumbers = useMemo(() => positiveScoreHoleNumbers(scorecardScores), [scorecardScores])
  const selectedHoleSet = useMemo(() => new Set(selectedHoleNumbers), [selectedHoleNumbers])
  const selectedScoreTotal = useMemo(
    () => selectedHoleNumbers.reduce((sum, holeNumber) => sum + Number.parseInt(scorecardScores[String(holeNumber)] || "0", 10), 0),
    [scorecardScores, selectedHoleNumbers]
  )
  const selectedParTotal = useMemo(
    () => scorecardHoles.reduce((sum, hole) => (selectedHoleSet.has(hole.number) ? sum + (hole.par || 0) : sum), 0),
    [scorecardHoles, selectedHoleSet]
  )
  const headerScoreSummary = useMemo(() => {
    if (!hasAppliedScorecard || selectedHoleNumbers.length === 0) {
      return null
    }

    return `${selectedScoreTotal} (${scoreDeltaLabel(selectedScoreTotal, selectedParTotal)})`
  }, [hasAppliedScorecard, selectedHoleNumbers.length, selectedParTotal, selectedScoreTotal])
  const selectedHoles = useMemo(
    () => holes
      .filter((hole) => selectedHoleNumbers.includes(hole.number))
      .sort((a, b) => a.number - b.number),
    [holes, selectedHoleNumbers]
  )
  useEffect(() => {
    if (isPutterShot) {
      return
    }

    if (selectedSwingTypeId.length === 0) {
      return
    }

    const selectedIsVisible = visibleSwingTypes.some((swingType) => String(swingType.id) === selectedSwingTypeId)
    if (!selectedIsVisible) {
      setSelectedSwingTypeId("")
    }
  }, [isPutterShot, selectedSwingTypeId, visibleSwingTypes])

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

  function handleScoreInputChange(holeNumber, rawValue) {
    if (rawValue.length === 0) {
      setScorecardScores((currentScores) => ({ ...currentScores, [String(holeNumber)]: "" }))
      return
    }

    const parsedValue = Number.parseInt(rawValue, 10)
    if (!Number.isInteger(parsedValue)) {
      return
    }

    const normalizedValue = Math.max(1, Math.min(parsedValue, 20))
    setScorecardScores((currentScores) => ({ ...currentScores, [String(holeNumber)]: String(normalizedValue) }))
  }

  async function persistScorecardSelection() {
    const csrfToken = document.querySelector("meta[name='csrf-token']")?.getAttribute("content") || ""
    const scoreEntries = selectedHoleNumbers.map((holeNumber) => ({
      hole_number: holeNumber,
      score: Number.parseInt(scorecardScores[String(holeNumber)] || "0", 10)
    }))

    const response = await fetch(`/rounds/${encodeURIComponent(round.externalId)}/scorecard`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-CSRF-Token": csrfToken
      },
      body: JSON.stringify({
        score_entries: scoreEntries
      })
    })

    if (!response.ok) {
      throw new Error("Could not save scorecard.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not save scorecard.")
    }
  }

  async function applyScorecardSelection() {
    if (selectedHoleNumbers.length === 0 || isApplyingScorecard) {
      return
    }

    setIsApplyingScorecard(true)
    setHoleErrorMessage("")

    try {
      await persistScorecardSelection()
      const loadedHolesByNumber = new Map(holes.map((hole) => [hole.number, hole]))
      const missingHoleNumbers = selectedHoleNumbers.filter((holeNumber) => !loadedHolesByNumber.has(holeNumber))
      const loadedMissingHoles = await Promise.all(missingHoleNumbers.map((holeNumber) => loadHoleDetails(holeNumber)))
      loadedMissingHoles.forEach((hole) => loadedHolesByNumber.set(hole.number, hole))

      const orderedSelectedHoles = selectedHoleNumbers
        .map((holeNumber) => loadedHolesByNumber.get(holeNumber))
        .filter(Boolean)
      setHoles(orderedSelectedHoles)
      setHasAppliedScorecard(true)
    } catch {
      setHoleErrorMessage("Could not save scorecard or load selected holes.")
    } finally {
      setIsApplyingScorecard(false)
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
    setSelectedMentalFocusId(shot?.mentalFocusId ? String(shot.mentalFocusId) : "")
    setAllowScoreIncrease(options.allowScoreIncrease === true)
    setShotErrorMessage("")
    setIsLoadingShotOptions(true)

    try {
      const [lieTypeOptions, clubOptions, swingTypeOptions, contactTypeOptions, launchDirectionOptions, ballFlightOptions, shotOutcomeOptions, shotResultOptions, mentalFocusOptions] = await Promise.all([
        loadLieTypes(),
        loadBagClubs(),
        loadSwingTypes(),
        loadContactTypes(),
        loadLaunchDirections(),
        loadBallFlights(),
        loadShotOutcomes(),
        loadShotResults(),
        loadMentalFocuses()
      ])
      setLieTypes(lieTypeOptions)
      setClubs(clubOptions)
      setSwingTypes(swingTypeOptions)
      setContactTypes(contactTypeOptions)
      setLaunchDirections(launchDirectionOptions)
      setBallFlights(ballFlightOptions)
      setShotOutcomes(shotOutcomeOptions)
      setShotResults(shotResultOptions)
      setMentalFocuses(mentalFocusOptions)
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
    setAllowScoreIncrease(false)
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

  async function loadMentalFocuses() {
    const response = await fetch("/mental-focuses", {
      headers: {
        Accept: "application/json"
      }
    })

    if (!response.ok) {
      throw new Error("Could not load mental focuses.")
    }

    const payload = await response.json()
    if (payload.status !== "success") {
      throw new Error("Could not load mental focuses.")
    }

    return Array.isArray(payload.data?.mentalFocuses) ? payload.data.mentalFocuses : []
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
      let payload = null
      let allowScoreIncreaseForRequest = overrides.allow_score_increase === true || allowScoreIncrease
      for (let attempt = 0; attempt < 2; attempt += 1) {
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
            shot_result_id: overrides.shot_result_id || selectedShotResultId,
            mental_focus_id: overrides.mental_focus_id || selectedMentalFocusId,
            allow_score_increase: allowScoreIncreaseForRequest
          })
        })

        payload = await response.json()
        if (response.ok && payload.status === "success" && payload.data?.shot) {
          break
        }

        const requiresScoreIncreaseConfirmation = payload?.data?.requiresScoreIncreaseConfirmation === true
        if (!isEditingShot && requiresScoreIncreaseConfirmation && !allowScoreIncreaseForRequest) {
          const currentScore = payload?.data?.currentScore || 0
          const nextScore = payload?.data?.nextScore || 0
          const shouldIncreaseScore = window.confirm(`Adding this shot will change Hole ${activeShotHoleNumber} score from ${currentScore} to ${nextScore}. Continue?`)
          if (!shouldIncreaseScore) {
            throw new Error("Shot save canceled.")
          }

          allowScoreIncreaseForRequest = true
          setAllowScoreIncrease(true)
          continue
        }

        throw new Error("Could not save shot.")
      }

      if (payload?.status !== "success" || !payload.data?.shot) {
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
      setScorecardScores((currentScores) => {
        const holeNumberKey = String(activeShotHoleNumber)
        const currentScore = Number.parseInt(currentScores[holeNumberKey] || "0", 10)
        if (savedShot.shotNumber <= currentScore) {
          return currentScores
        }

        return {
          ...currentScores,
          [holeNumberKey]: String(savedShot.shotNumber)
        }
      })
      closeAddShotModal()
    } catch (error) {
      if (error instanceof Error && error.message === "Shot save canceled.") {
        return
      }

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
      { key: "mental-focus", value: shot.mentalFocusName, step: 8 },
      { key: "result", value: shot.shotResultName, step: 9 }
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
      return selectedMentalFocusId.length > 0
    }

    if (shotModalStep === 9) {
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

      let nextShotCount = null
      setHoles((currentHoles) =>
        currentHoles.map((hole) => {
          if (hole.number !== holeNumber) {
            return hole
          }

          const remainingShots = (Array.isArray(hole.shots) ? hole.shots : []).filter((shot) => shot.id !== shotId)
          const renumberedShots = remainingShots.map((shot, index) => ({ ...shot, shotNumber: index + 1 }))
          nextShotCount = renumberedShots.length
          return { ...hole, shots: renumberedShots }
        })
      )
      if (nextShotCount !== null) {
        setScorecardScores((currentScores) => {
          const holeNumberKey = String(holeNumber)
          const currentScore = Number.parseInt(currentScores[holeNumberKey] || "0", 10)
          if (nextShotCount >= currentScore) {
            return currentScores
          }

          return {
            ...currentScores,
            [holeNumberKey]: nextShotCount > 0 ? String(nextShotCount) : ""
          }
        })
      }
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

  async function handleAddShotClick(hole) {
    if (isSavingShot) {
      return
    }

    const currentShotCount = Array.isArray(hole.shots) ? hole.shots.length : 0
    const scoreLimit = Number.parseInt(scorecardScores[String(hole.number)] || "0", 10)
    if (scoreLimit > 0 && currentShotCount >= scoreLimit) {
      const nextScore = currentShotCount + 1
      const shouldIncreaseScore = window.confirm(`Adding another shot will change Hole ${hole.number} score from ${scoreLimit} to ${nextScore}. Continue?`)
      if (!shouldIncreaseScore) {
        return
      }

      await openAddShotModal(hole.number, null, { allowScoreIncrease: true })
      return
    }

    await openAddShotModal(hole.number)
  }

  function renderScorecardTable(label, nineHoles) {
    if (nineHoles.length === 0) {
      return null
    }

    const scoreTotal = nineHoles.reduce((sum, hole) => {
      const score = Number.parseInt(scorecardScores[String(hole.number)] || "", 10)
      if (!Number.isInteger(score) || score <= 0) {
        return sum
      }

      return sum + score
    }, 0)

    return (
      <section className="card rounded-none border border-base-content/15 bg-base-100">
        <div className="card-body gap-3 p-4">
          <h2 className="card-title text-xl">{label}</h2>
          <div className="md:hidden">
            <table className="table table-xs w-full table-fixed border-collapse">
              <thead>
                <tr>
                  <th className="border border-base-content/20 bg-base-200 px-2 py-2 text-left">Hole</th>
                  <th className="border border-base-content/20 bg-base-200 px-2 py-2 text-center">Par</th>
                  <th className="border border-base-content/20 bg-base-200 px-2 py-2 text-center">Distance</th>
                  <th className="border border-base-content/20 bg-base-200 px-2 py-2 text-center">Score</th>
                </tr>
              </thead>
              <tbody>
                {nineHoles.map((hole) => (
                  <tr key={`mobile-row-${hole.number}`}>
                    <td className="border border-base-content/20 px-2 py-2 font-semibold">{hole.number}</td>
                    <td className="border border-base-content/20 px-2 py-2 text-center">{hole.par || "-"}</td>
                    <td className="border border-base-content/20 px-2 py-2 text-center">{hole.yardage || "-"}</td>
                    <td className="border border-base-content/20 px-1 py-1 text-center">
                      <label className="sr-only" htmlFor={`hole-score-mobile-${hole.number}`}>Hole {hole.number} score</label>
                      <input
                        id={`hole-score-mobile-${hole.number}`}
                        name={`hole-score-mobile-${hole.number}`}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={2}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={scorecardScores[String(hole.number)] || ""}
                        onChange={(event) => handleScoreInputChange(hole.number, event.target.value)}
                        className="input mx-auto block w-14 rounded-none border border-base-content/25 text-center text-base-content placeholder:text-neutral/90 focus:border-primary focus:outline-none"
                        placeholder="-"
                      />
                    </td>
                  </tr>
                ))}
                <tr>
                  <th className="border border-base-content/20 bg-base-200 px-2 py-2 text-left font-semibold">Total</th>
                  <td className="border border-base-content/20 bg-base-200 px-2 py-2 text-center font-semibold">{totalFor(nineHoles, "par")}</td>
                  <td className="border border-base-content/20 bg-base-200 px-2 py-2 text-center font-semibold">{totalFor(nineHoles, "yardage")}</td>
                  <td className="border border-base-content/20 bg-base-200 px-2 py-2 text-center font-semibold">{scoreTotal}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="hidden md:block">
            <table className="table table-xs w-full table-fixed border-collapse">
              <tbody>
                <tr>
                  <th scope="row" className="border border-base-content/20 bg-base-200 px-1 py-2 text-left text-[11px]">Hole</th>
                  {nineHoles.map((hole) => (
                    <td key={`hole-number-${hole.number}`} className="border border-base-content/20 px-1 py-2 text-center text-[11px] font-semibold">{hole.number}</td>
                  ))}
                  <td className="border border-base-content/20 bg-base-200 px-1 py-2 text-center text-[11px] font-semibold">Total</td>
                </tr>
                <tr>
                  <th scope="row" className="border border-base-content/20 bg-base-200 px-1 py-2 text-left text-[11px]">Par</th>
                  {nineHoles.map((hole) => (
                    <td key={`hole-par-${hole.number}`} className="border border-base-content/20 px-1 py-2 text-center text-[11px]">{hole.par || "-"}</td>
                  ))}
                  <td className="border border-base-content/20 bg-base-200 px-1 py-2 text-center text-[11px] font-semibold">{totalFor(nineHoles, "par")}</td>
                </tr>
                <tr>
                  <th scope="row" className="border border-base-content/20 bg-base-200 px-1 py-2 text-left text-[11px]">Distance</th>
                  {nineHoles.map((hole) => (
                    <td key={`hole-yardage-${hole.number}`} className="border border-base-content/20 px-1 py-2 text-center text-[11px]">{hole.yardage || "-"}</td>
                  ))}
                  <td className="border border-base-content/20 bg-base-200 px-1 py-2 text-center text-[11px] font-semibold">{totalFor(nineHoles, "yardage")}</td>
                </tr>
                <tr>
                  <th scope="row" className="border border-base-content/20 bg-base-200 px-1 py-2 text-left text-[11px]">Score</th>
                  {nineHoles.map((hole) => (
                    <td key={`hole-score-${hole.number}`} className="border border-base-content/20 px-1 py-1 text-center">
                      <label className="sr-only" htmlFor={`hole-score-${hole.number}`}>Hole {hole.number} score</label>
                      <input
                        id={`hole-score-${hole.number}`}
                        name={`hole-score-${hole.number}`}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={2}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={scorecardScores[String(hole.number)] || ""}
                        onChange={(event) => handleScoreInputChange(hole.number, event.target.value)}
                        className="input mx-auto block w-14 rounded-none border border-base-content/25 text-center text-base-content placeholder:text-neutral/90 focus:border-primary focus:outline-none"
                        placeholder="-"
                      />
                    </td>
                  ))}
                  <td className="border border-base-content/20 bg-base-200 px-1 py-2 text-center text-[11px] font-semibold">{scoreTotal}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    )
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
              {formatPlayedOn(round.playedOn)} - {round.teeName} Tees{headerScoreSummary ? ` - ${headerScoreSummary}` : ""}
            </p>
          </div>
        </section>

        <div className="mt-4 w-full space-y-4">
          {holeErrorMessage ? <p className="text-sm text-error">{holeErrorMessage}</p> : null}

          {renderScorecardTable("Front 9", frontNine)}
          {renderScorecardTable("Back 9", backNine)}

          <section className="card rounded-none border border-base-content/15 bg-base-100">
            <div className="card-body gap-3">
              <p className="text-sm text-base-content/70">
                Enter scores first, then continue to log shot details for those holes.
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="btn btn-primary rounded-none"
                  onClick={applyScorecardSelection}
                  disabled={isApplyingScorecard || selectedHoleNumbers.length === 0}
                >
                  {isApplyingScorecard ? "Loading holes..." : "Continue to Shot Details"}
                </button>
                <p className="text-sm text-base-content/70">
                  {selectedHoleNumbers.length} hole{selectedHoleNumbers.length === 1 ? "" : "s"} selected
                </p>
              </div>
            </div>
          </section>

          {hasAppliedScorecard && selectedHoles.length === 0 ? (
            <p className="text-sm text-base-content/70">No hole scores entered yet.</p>
          ) : null}

          {selectedHoles.map((hole) => {
            const measurementLabel = hole.measurementType === "meters" ? "meters" : "yards"
            const selectedScore = Number.parseInt(scorecardScores[String(hole.number)] || "", 10)
            const holeScore = Number.isInteger(selectedScore) && selectedScore > 0
              ? selectedScore
              : (Array.isArray(hole.shots) ? hole.shots.length : 0)

            return (
              <section key={hole.number} className="card rounded-none border border-base-content/15 bg-base-100">
                <div className="card-body gap-4">
                  <h2 className="card-title text-2xl">
                    Hole {hole.number} - Par {hole.par || "-"} - {hole.yardage || "-"} {measurementLabel} - Score {holeScore}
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
                      onClick={() => handleAddShotClick(hole)}
                      disabled={isSavingShot}
                    >
                      Add Shot
                    </button>
                  </div>
                </div>
              </section>
            )
          })}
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
                      {visibleSwingTypes.map((swingType) => (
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
                    <h3 className="text-lg font-semibold">Were you mentally engaged while taking this shot?</h3>
                    <fieldset className="space-y-3">
                      {mentalFocuses.map((mentalFocus) => (
                        <label
                          key={mentalFocus.id}
                          className={`block cursor-pointer border p-4 transition-colors ${
                            selectedMentalFocusId === String(mentalFocus.id)
                              ? "border-primary bg-base-200"
                              : "border-base-300 bg-base-100 hover:bg-base-200"
                          }`}
                        >
                          <input
                            type="radio"
                            name="mental_focus"
                            className="sr-only"
                            value={mentalFocus.id}
                            checked={selectedMentalFocusId === String(mentalFocus.id)}
                            onChange={(event) => {
                              const selectedValue = event.target.value
                              setSelectedMentalFocusId(selectedValue)
                              if (isQuickEditMode) {
                                return
                              }

                              setShotModalStep(9)
                            }}
                          />
                          <p className="font-semibold">{mentalFocus.name}</p>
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

                {shotModalStep === 9 && (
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
