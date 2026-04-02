class RoundShotsController < InertiaController
  before_action :require_authentication

  def create
    hole_number = params[:hole_number].to_i
    if hole_number <= 0
      render json: { status: "fail", data: { holeNumber: [ "is required" ] } }, status: :unprocessable_content
      return
    end

    round = current_user.rounds.includes(:course).find_by(external_id: params[:external_id])
    if !round
      render json: { status: "fail", data: { roundExternalId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    hole = round.course.holes.find_by(name: hole_number.to_s)
    if !hole
      render json: { status: "fail", data: { holeNumber: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    shot_report = nil

    ActiveRecord::Base.transaction do
      hole_report = round.hole_reports.lock.find_or_initialize_by(hole: hole)
      next_shot_number = hole_report.persisted? ? hole_report.shot_reports.maximum(:shot_number).to_i + 1 : 1
      existing_score = hole_report.score.to_i
      score_limit = existing_score > 0 ? existing_score : next_shot_number

      if next_shot_number > score_limit && !allow_score_increase?
        render json: {
          status: "fail",
          data: {
            score: [ "would change and requires confirmation" ],
            requiresScoreIncreaseConfirmation: true,
            currentScore: score_limit,
            nextScore: next_shot_number
          }
        }, status: :unprocessable_content
        raise ActiveRecord::Rollback
      end

      hole_report.score = next_shot_number > score_limit ? next_shot_number : score_limit
      hole_report.save!

      shot_report = hole_report.shot_reports.create!(shot_create_params.merge(shot_number: next_shot_number))
    end

    if shot_report.nil?
      return
    end

    render json: {
      status: "success",
      data: {
        shot: shot_payload(shot_report)
      }
    }, status: :created
  rescue ActiveRecord::RecordInvalid => error
    render json: { status: "fail", data: error.record.errors.to_hash(true) }, status: :unprocessable_content
  end

  def update
    round = current_user.rounds.find_by(external_id: params[:external_id])
    if !round
      render json: { status: "fail", data: { roundExternalId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    shot_report = ShotReport.joins(:hole_report).find_by(id: params[:id], hole_reports: { round_id: round.id })
    if !shot_report
      render json: { status: "fail", data: { shotId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    shot_report.update!(shot_create_params)

    render json: {
      status: "success",
      data: {
        shot: shot_payload(shot_report)
      }
    }
  rescue ActiveRecord::RecordInvalid => error
    render json: { status: "fail", data: error.record.errors.to_hash(true) }, status: :unprocessable_content
  end

  def destroy
    round = current_user.rounds.find_by(external_id: params[:external_id])
    if !round
      render json: { status: "fail", data: { roundExternalId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    shot_report = ShotReport.joins(:hole_report).find_by(id: params[:id], hole_reports: { round_id: round.id })
    if !shot_report
      render json: { status: "fail", data: { shotId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    ActiveRecord::Base.transaction do
      hole_report = shot_report.hole_report
      shot_report.destroy!

      remaining_shots = hole_report.shot_reports.order(:shot_number, :id).to_a
      if remaining_shots.empty?
        hole_report.destroy!
      else
        remaining_shots.each_with_index do |remaining_shot, index|
          remaining_shot.update!(shot_number: index + 1)
        end
        hole_report.update!(score: remaining_shots.count)
      end
    end

    render json: { status: "success", data: { shotId: params[:id].to_i } }
  end

  def reorder
    hole_number = params[:hole_number].to_i
    if hole_number <= 0
      render json: { status: "fail", data: { holeNumber: [ "is required" ] } }, status: :unprocessable_content
      return
    end

    shot_ids = Array(params[:shot_ids]).map(&:to_i).reject(&:zero?)
    if shot_ids.empty?
      render json: { status: "fail", data: { shotIds: [ "are required" ] } }, status: :unprocessable_content
      return
    end

    round = current_user.rounds.includes(:course).find_by(external_id: params[:external_id])
    if !round
      render json: { status: "fail", data: { roundExternalId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    hole = round.course.holes.find_by(name: hole_number.to_s)
    if !hole
      render json: { status: "fail", data: { holeNumber: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    hole_report = round.hole_reports.find_by(hole_id: hole.id)
    if !hole_report
      render json: { status: "fail", data: { holeReport: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    existing_shot_ids = hole_report.shot_reports.order(:shot_number).pluck(:id)
    if existing_shot_ids.sort != shot_ids.sort
      render json: { status: "fail", data: { shotIds: [ "must include all shots for the hole" ] } }, status: :unprocessable_content
      return
    end

    ActiveRecord::Base.transaction do
      shot_ids.each_with_index do |shot_id, index|
        hole_report.shot_reports.where(id: shot_id).update_all(shot_number: index + 1, updated_at: Time.current)
      end
      hole_report.update!(score: shot_ids.length)
    end

    render json: { status: "success", data: { holeNumber: hole_number } }
  end

  private

  def shot_create_params
    params.permit(
      :club_id,
      :swing_type_id,
      :lie_type_id,
      :contact_type_id,
      :launch_direction_id,
      :ball_flight_id,
      :shot_outcome_id,
      :shot_result_id,
      :mental_focus_id
    )
  end

  def allow_score_increase?
    ActiveModel::Type::Boolean.new.cast(params[:allow_score_increase])
  end

  def shot_payload(shot_report)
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
end
