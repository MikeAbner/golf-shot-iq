require "test_helper"

class RoundEntryFlowTest < ActionDispatch::IntegrationTest
  test "dashboard includes add round button when signed in" do
    sign_in_existing_user

    get app_path

    assert_response :success
    assert_includes @response.body, "\"component\":\"App/Show\""
    assert_includes @response.body, new_round_path
  end

  test "new round flow allows frontend step navigation with backend data fetches and round creation" do
    sign_in_existing_user

    get new_round_path
    assert_response :success
    assert_includes @response.body, "\"component\":\"Rounds/New\""

    get new_round_course_select_path, params: { query: "Pebble" }, as: :json
    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal "Pebble", response.parsed_body["data"]["searchQuery"]
    assert_includes response.parsed_body["data"]["courses"].map { |course| course["externalId"] }, courses(:pebble).external_id

    get round_tee_select_path, params: { course_external_id: courses(:pebble).external_id }, as: :json
    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal courses(:pebble).external_id, response.parsed_body["data"]["course"]["externalId"]
    assert_includes response.parsed_body["data"]["tees"].map { |tee| tee["externalId"] }, tees(:blue_tee).external_id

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
    get new_round_path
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
