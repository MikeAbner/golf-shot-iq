class SwingTypesController < InertiaController
  before_action :require_authentication

  def index
    payload = {
      swingTypes: SwingType.all.map do |swing_type|
        {
          id: swing_type.id,
          name: swing_type.name
        }
      end
    }

    render json: { status: "success", data: payload }
  end
end
