class ShotResultsController < InertiaController
  before_action :require_authentication

  def index
    payload = {
      shotResults: ShotResult.all.map do |shot_result|
        {
          id: shot_result.id,
          name: shot_result.name
        }
      end
    }

    render json: { status: "success", data: payload }
  end
end
