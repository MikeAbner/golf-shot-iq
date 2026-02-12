class AppController < InertiaController
  before_action :require_authentication

  def show
    render inertia: "App/Show", props: {
      user: {
        email: current_user.email
      }
    }
  end
end
