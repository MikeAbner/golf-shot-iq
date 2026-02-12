require "test_helper"

class LandingPageTest < ActionDispatch::IntegrationTest
  test "renders daisyui-based landing page with required sections and links" do
    get root_path

    assert_response :success

    assert_select "header nav a[href='#{root_path}']", text: "Goft Shot IQ"
    assert_select "header nav a[href='#{sign_up_path}']", text: "Sign Up"
    assert_select "header nav a[href='#{sign_in_path}']", text: "Sign In"

    assert_select "section[aria-label='Hero']", count: 1
    assert_select "section[aria-label='Hero']", text: /Welcome to Golf Shot IQ/
    assert_select "section[aria-label='Hero']", text: /Insert Image Here/

    assert_select "section[aria-label='Features']", count: 1
    assert_select "section[aria-label='Features'] article.card", count: 3
    assert_select "section[aria-label='Features']", text: /Feature One/
    assert_select "section[aria-label='Features']", text: /Feature Two/
    assert_select "section[aria-label='Features']", text: /Feature Three/

    assert_select "footer a[href='#{root_path}']", text: "Home"
    assert_select "summary", text: "Menu", count: 0
  end
end
