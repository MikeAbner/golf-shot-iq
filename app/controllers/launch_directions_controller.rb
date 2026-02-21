class LaunchDirectionsController < InertiaController
  before_action :require_authentication

  def index
    payload = {
      launchDirections: LaunchDirection.all.map do |launch_direction|
        {
          id: launch_direction.id,
          name: launch_direction.name
        }
      end
    }

    render json: { status: "success", data: payload }
  end
end
