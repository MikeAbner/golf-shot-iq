class ShotOutcomesController < InertiaController
  before_action :require_authentication

  def index
    payload = {
      shotOutcomes: ShotOutcome.all.map do |shot_outcome|
        {
          id: shot_outcome.id,
          name: shot_outcome.name
        }
      end
    }

    render json: { status: "success", data: payload }
  end
end
