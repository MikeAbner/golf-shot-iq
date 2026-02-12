module ApplicationHelper
  def signed_in_user?
    return current_user.present? if respond_to?(:current_user, true)
    return Current.user.present? if defined?(Current) && Current.respond_to?(:user)

    false
  end
end
