class RoundsController < InertiaController
  before_action :require_authentication

  def new
    render inertia: "Rounds/New"
  end

  def create
    course = Course.find_by!(external_id: round_params[:course_external_id])
    tee = course.tees.find_by!(external_id: round_params[:tee_external_id])
    bag = current_user.bags.order(:created_at).first || current_user.bags.create!(name: "Default Bag")

    round = Round.create!(
      user: current_user,
      course: course,
      tee: tee,
      bag: bag,
      played_on: round_params[:played_on]
    )

    redirect_to round_path(round.external_id)
  end

  def show
    round = current_user.rounds.includes(
      :course,
      :tee,
      hole_reports: [ :hole, { shot_reports: [ :club, :swing_type, :lie_type, :contact_type, :launch_direction, :ball_flight, :shot_outcome, :shot_result, :mental_focus ] } ]
    ).find_by!(external_id: params[:external_id])
    course_holes = round.course.holes.to_a
    holes_by_number = course_holes.index_by { |hole| hole.name.to_i }
    tee_lengths = HolesTee.where(tee_id: round.tee_id, hole_id: course_holes.map(&:id)).pluck(:hole_id, :length).to_h
    hole_reports_by_number = round.hole_reports.index_by { |hole_report| hole_report.hole.name.to_i }
    ordered_hole_reports = round.hole_reports.sort_by { |hole_report| hole_report.hole.name.to_i }
    scorecard_holes = (1..round.course.hole_count).map do |hole_number|
      hole = holes_by_number[hole_number]
      hole_report = hole_reports_by_number[hole_number]

      {
        number: hole_number,
        par: hole.present? ? par_for(round, hole) : nil,
        yardage: hole.present? ? tee_lengths[hole.id] : nil,
        score: hole_report&.score
      }
    end

    render inertia: "Rounds/Show", props: {
      round: {
        externalId: round.external_id,
        playedOn: round.played_on,
        courseName: round.course.name.presence || round.course.external_id,
        holeCount: round.course.hole_count,
        teeName: round.tee.name,
        measurementType: round.course.measurement_type,
        scorecardHoles: scorecard_holes,
        holes: ordered_hole_reports.map do |hole_report|
          {
            number: hole_report.hole.name.to_i,
            par: par_for(round, hole_report.hole),
            yardage: tee_lengths[hole_report.hole_id],
            measurementType: round.course.measurement_type,
            shots: hole_report.shot_reports.sort_by(&:shot_number).map do |shot_report|
              {
                id: shot_report.id,
                shotNumber: shot_report.shot_number,
                clubId: shot_report.club_id,
                clubName: shot_report.club&.short_name.presence || shot_report.club&.name,
                swingTypeId: shot_report.swing_type_id,
                swingTypeName: shot_report.swing_type&.name,
                lieTypeId: shot_report.lie_type_id,
                lieTypeName: shot_report.lie_type&.name,
                contactTypeId: shot_report.contact_type_id,
                contactTypeName: shot_report.contact_type&.name,
                launchDirectionId: shot_report.launch_direction_id,
                launchDirectionName: shot_report.launch_direction&.name,
                ballFlightId: shot_report.ball_flight_id,
                ballFlightName: shot_report.ball_flight&.name,
                shotOutcomeId: shot_report.shot_outcome_id,
                shotOutcomeName: shot_report.shot_outcome&.name,
                shotResultId: shot_report.shot_result_id,
                shotResultName: shot_report.shot_result&.name,
                mentalFocusId: shot_report.mental_focus_id,
                mentalFocusName: shot_report.mental_focus&.name
              }
            end
          }
        end
      }
    }
  end

  private

  def round_params
    params.permit(:course_external_id, :tee_external_id, :played_on)
  end

  def par_for(round, hole)
    if round.tee_type == "womens"
      hole.womens_par || hole.mens_par
    else
      hole.mens_par || hole.womens_par
    end
  end
end
