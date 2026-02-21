class HolesTeesController < InertiaController
  before_action :require_authentication

  def show
    hole_number = params[:hole_number].to_i
    if hole_number <= 0
      render json: { status: "fail", data: { holeNumber: [ "is required" ] } }, status: :unprocessable_content
      return
    end

    round = current_user.rounds.includes(:course, :tee).find_by(external_id: params[:external_id])
    if !round
      render json: { status: "fail", data: { roundExternalId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    hole = round.course.holes.find_by(name: hole_number.to_s)
    if !hole
      render json: { status: "fail", data: { holeNumber: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    hole_tee = HolesTee.find_by(hole_id: hole.id, tee_id: round.tee_id)
    if !hole_tee
      render json: { status: "fail", data: { holeTee: [ "is unavailable" ] } }, status: :unprocessable_content
      return
    end

    payload = {
      holeNumber: hole_number,
      par: par_for(round, hole),
      yardage: hole_tee.length,
      measurementType: round.course.measurement_type
    }

    render json: { status: "success", data: payload }
  end

  private

  def par_for(round, hole)
    if round.tee_type == "womens"
      hole.womens_par || hole.mens_par
    else
      hole.mens_par || hole.womens_par
    end
  end
end
