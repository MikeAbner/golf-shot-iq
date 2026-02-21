class LieTypesController < InertiaController
  before_action :require_authentication

  def index
    payload = {
      lieTypes: LieType.order(:display_order, :name).map do |lie_type|
        {
          id: lie_type.id,
          name: lie_type.name
        }
      end
    }

    render json: { status: "success", data: payload }
  end
end
