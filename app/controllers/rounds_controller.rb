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
    round = current_user.rounds.includes(:course, :tee).find_by!(external_id: params[:external_id])

    render inertia: "Rounds/Show", props: {
      round: {
        externalId: round.external_id,
        playedOn: round.played_on,
        courseName: round.course.name.presence || round.course.external_id,
        holeCount: round.course.hole_count,
        teeName: round.tee.name
      }
    }
  end

  private

  def round_params
    params.permit(:course_external_id, :tee_external_id, :played_on)
  end
end
