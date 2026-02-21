class ContactTypesController < InertiaController
  before_action :require_authentication

  def index
    payload = {
      contactTypes: ContactType.all.map do |contact_type|
        {
          id: contact_type.id,
          name: contact_type.name
        }
      end
    }

    render json: { status: "success", data: payload }
  end
end
