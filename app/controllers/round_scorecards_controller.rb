class RoundScorecardsController < InertiaController
  before_action :require_authentication

  def update
    round = current_user.rounds.includes(:course).find_by(external_id: params[:external_id])
    if !round
      render json: { status: "fail", data: { roundExternalId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    score_entries = normalized_score_entries
    if score_entries.empty?
      render json: { status: "fail", data: { scoreEntries: [ "are required" ] } }, status: :unprocessable_content
      return
    end

    hole_numbers = score_entries.map { |entry| entry[:hole_number] }
    holes_by_number = round.course.holes.where(name: hole_numbers.map(&:to_s)).index_by { |hole| hole.name.to_i }

    invalid_hole_numbers = hole_numbers.reject { |hole_number| holes_by_number.key?(hole_number) }
    if invalid_hole_numbers.any?
      render json: { status: "fail", data: { holeNumbers: [ "contain invalid values" ] } }, status: :unprocessable_content
      return
    end

    ActiveRecord::Base.transaction do
      existing_hole_reports = round.hole_reports.lock.includes(:shot_reports).to_a
      existing_hole_reports_by_hole_id = existing_hole_reports.index_by(&:hole_id)
      submitted_hole_ids = []

      score_entries.each do |entry|
        hole = holes_by_number[entry[:hole_number]]
        submitted_hole_ids << hole.id
        hole_report = existing_hole_reports_by_hole_id[hole.id] || round.hole_reports.build(hole: hole)
        hole_report.score = entry[:score]
        hole_report.save!
      end

      stale_hole_reports = existing_hole_reports.reject { |hole_report| submitted_hole_ids.include?(hole_report.hole_id) }
      stale_hole_reports.each do |hole_report|
        shot_count = hole_report.shot_reports.length
        if shot_count > 0
          if hole_report.score != shot_count
            hole_report.update!(score: shot_count)
          end
        else
          hole_report.destroy!
        end
      end
    end

    render json: {
      status: "success",
      data: {
        holeNumbers: hole_numbers
      }
    }
  rescue ActiveRecord::RecordInvalid => error
    render json: { status: "fail", data: error.record.errors.to_hash(true) }, status: :unprocessable_content
  end

  private

  def normalized_score_entries
    raw_entries = Array(params[:score_entries])

    raw_entries.filter_map do |entry|
      hole_number = entry[:hole_number].to_i
      score = entry[:score].to_i

      if hole_number <= 0 || score <= 0
        next
      end

      if score > 99
        next
      end

      {
        hole_number: hole_number,
        score: score
      }
    end.uniq { |entry| entry[:hole_number] }
  end
end
