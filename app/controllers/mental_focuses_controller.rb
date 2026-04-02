class MentalFocusesController < InertiaController
  before_action :require_authentication

  def index
    payload = {
      mentalFocuses: MentalFocus.order(:display_order, :name).map do |mental_focus|
        {
          id: mental_focus.id,
          name: mental_focus.name
        }
      end
    }

    render json: { status: "success", data: payload }
  end
end
