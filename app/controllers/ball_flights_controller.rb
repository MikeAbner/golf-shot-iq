class BallFlightsController < InertiaController
  before_action :require_authentication

  def index
    payload = {
      ballFlights: BallFlight.all.map do |ball_flight|
        {
          id: ball_flight.id,
          name: ball_flight.name
        }
      end
    }

    render json: { status: "success", data: payload }
  end
end
