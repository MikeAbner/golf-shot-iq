require "test_helper"

class RoundEntryFlowTest < ActionDispatch::IntegrationTest
  test "dashboard includes add round button when signed in" do
    sign_in_existing_user

    get app_path

    assert_response :success
    assert_includes @response.body, "\"component\":\"App/Show\""
    assert_includes @response.body, new_round_date_select_path
  end

  test "new round flow allows course search, tee selection, and round creation" do
    sign_in_existing_user

    get new_round_date_select_path
    assert_response :success
    assert_includes @response.body, "\"component\":\"Rounds/DateSelect\""

    get new_round_course_search_path
    assert_response :success
    assert_includes @response.body, "\"component\":\"Rounds/CourseSearch\""

    get new_round_course_select_path, params: { query: "Pebble" }
    assert_response :success
    assert_includes @response.body, "\"component\":\"Rounds/CourseSelect\""
    assert_includes @response.body, courses(:pebble).external_id

    get round_tee_select_path, params: { course_external_id: courses(:pebble).external_id }
    assert_response :success
    assert_includes @response.body, "\"component\":\"Rounds/TeeSelect\""
    assert_includes @response.body, tees(:blue_tee).name

    assert_difference "Round.count", 1 do
      post rounds_path, params: {
        course_external_id: courses(:pebble).external_id,
        tee_external_id: tees(:blue_tee).external_id,
        played_on: "2026-02-01"
      }
    end
    created_round = Round.order(:created_at).last
    assert_redirected_to round_path(created_round.external_id)

    follow_redirect!
    assert_response :success
    assert_includes @response.body, "\"component\":\"Rounds/Show\""
    assert_includes @response.body, created_round.external_id
  end

  test "round routes require authentication" do
    get new_round_date_select_path
    assert_redirected_to sign_in_path

    get new_round_course_search_path
    assert_redirected_to sign_in_path

    get new_round_course_select_path, params: { query: "Pebble" }
    assert_redirected_to sign_in_path

    get round_tee_select_path, params: { course_external_id: courses(:pebble).external_id }
    assert_redirected_to sign_in_path
  end

  private

  def sign_in_existing_user
    post sign_in_path, params: {
      session: {
        email: users(:existing_user).email,
        password: "Password123"
      }
    }
    assert_redirected_to app_path
  end
end
