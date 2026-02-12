class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern

  # Changes to the importmap will invalidate the etag for HTML responses
  stale_when_importmap_changes

  before_action :load_current_user
  helper_method :current_user

  private

  def current_user
    @current_user
  end

  def sign_in_user(user)
    @current_user = user
    write_auth_cookie(user.external_id)
  end

  def sign_out_user
    @current_user = nil
    cookies.delete(:user_external_id)
  end

  def require_authentication
    if current_user.blank?
      redirect_to sign_in_path, alert: "Please sign in to continue."
    end
  end

  def load_current_user
    @current_user = nil
    user_external_id = cookies.signed[:user_external_id]

    if user_external_id.present?
      @current_user = User.find_by(external_id: user_external_id)
    end

    if @current_user.present?
      write_auth_cookie(@current_user.external_id)
    end
  end

  def write_auth_cookie(external_id)
    cookies.signed[:user_external_id] = {
      value: external_id,
      httponly: true,
      same_site: :lax,
      expires: 30.days.from_now
    }
  end
end
