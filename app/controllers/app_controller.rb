class AppController < InertiaController
  before_action :require_authentication

  def show
    rounds = current_user.rounds.includes(:course).order(Arel.sql("played_on DESC NULLS LAST"), created_at: :desc)

    render inertia: "App/Show", props: {
      user: {
        email: current_user.email
      },
      newRoundPath: new_round_path,
      rounds: rounds.map do |round|
        {
          externalId: round.external_id,
          playedOn: round.played_on,
          courseName: round.course.name.presence || round.course.external_id,
          showPath: round_path(round.external_id)
        }
      end
    }
  end
end
