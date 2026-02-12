class SessionsController < ApplicationController
  layout "landing"

  def new
    @field_errors = {}

    if current_user.present?
      redirect_to app_path
    end
  end

  def create
    @field_errors = {}
    email = session_params[:email].to_s.strip.downcase
    password = session_params[:password].to_s
    @email = email

    if email.blank?
      @field_errors[:email] = "Please fill out this field."
    end
    if password.blank?
      @field_errors[:password] = "Please fill out this field."
    end
    if @field_errors.present?
      render :new, status: :unprocessable_content
      return
    end

    user = User.find_by(email: email)
    if user.present? && user.authenticate(password)
      sign_in_user(user)
      redirect_to app_path
    else
      @field_errors[:email] = "Check your email and password."
      @field_errors[:password] = "Password must match your account."
      render :new, status: :unprocessable_content
    end
  end

  def destroy
    sign_out_user
    redirect_to root_path
  end

  private

  def session_params
    params.require(:session).permit(:email, :password)
  end
end
