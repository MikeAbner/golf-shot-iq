require "test_helper"

class UserAuthenticationTest < ActionDispatch::IntegrationTest
  test "user can sign up and gets redirected to app" do
    post sign_up_path, params: {
      user: {
        email: "signup@example.com",
        password: "Password123",
        password_confirmation: "Password123"
      }
    }

    assert_redirected_to app_path
    follow_redirect!

    assert_response :success
    assert_includes @response.body, "\"component\":\"App/Show\""
    assert_includes @response.body, "signup@example.com"
  end

  test "invalid sign up returns unprocessable content and shows errors" do
    post sign_up_path, params: {
      user: {
        email: "bad-email",
        password: "short",
        password_confirmation: "different"
      }
    }

    assert_response :unprocessable_content
    assert_select "p.label", text: /is invalid/
    assert_select "p.label", text: /at least 8 characters/
    assert_select "p.label", text: /does not match password/
  end

  test "existing user can sign in and reach app" do
    post sign_in_path, params: {
      session: {
        email: users(:existing_user).email,
        password: "Password123"
      }
    }

    assert_redirected_to app_path
    follow_redirect!

    assert_response :success
    assert_includes @response.body, "\"component\":\"App/Show\""
  end

  test "invalid sign in returns unprocessable content" do
    post sign_in_path, params: {
      session: {
        email: users(:existing_user).email,
        password: "WrongPassword123"
      }
    }

    assert_response :unprocessable_content
    assert_select "fieldset p.label", text: /Check your email and password/
    assert_select "fieldset p.label", text: /Password must match your account/
  end

  test "empty sign in shows inline required messages" do
    post sign_in_path, params: {
      session: {
        email: "",
        password: ""
      }
    }

    assert_response :unprocessable_content
    assert_select "fieldset p.label", text: /Please fill out this field\./, count: 2
  end

  test "signed in user can sign out and must sign in again for app" do
    post sign_in_path, params: {
      session: {
        email: users(:existing_user).email,
        password: "Password123"
      }
    }
    assert_redirected_to app_path

    delete sign_out_path
    assert_redirected_to root_path

    get app_path
    assert_redirected_to sign_in_path
  end

  test "landing page shows signed in menu and hides auth links" do
    post sign_in_path, params: {
      session: {
        email: users(:existing_user).email,
        password: "Password123"
      }
    }
    assert_redirected_to app_path

    get root_path
    assert_response :success
    assert_select "summary", text: "Menu"
    assert_select "a[href='#{sign_up_path}']", count: 0
    assert_select "a[href='#{sign_in_path}']", count: 0
    assert_select "a[href='#{app_path}']", text: "Go to App"
    assert_select "a[href='#{app_path}']", text: "Account"
    assert_select "form[action='#{sign_out_path}'] button", text: "Sign Out"
  end

  test "app requires authentication" do
    get app_path

    assert_redirected_to sign_in_path
  end
end
