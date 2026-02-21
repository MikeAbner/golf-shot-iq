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

  test "round hole tee endpoint returns hole data for round tee and hole number" do
    sign_in_existing_user

    get round_hole_tee_path(rounds(:existing_round).external_id), params: { hole_number: 1 }, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal 1, response.parsed_body["data"]["holeNumber"]
    assert_equal 4, response.parsed_body["data"]["par"]
    assert_equal 420, response.parsed_body["data"]["yardage"]
    assert_equal "yards", response.parsed_body["data"]["measurementType"]
  end

  test "lie types endpoint returns lie type options" do
    sign_in_existing_user

    get lie_types_path, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_includes response.parsed_body["data"]["lieTypes"].map { |lie_type| lie_type["name"] }, lie_types(:fairway).name
  end

  test "swing types endpoint returns swing type options" do
    sign_in_existing_user

    get swing_types_path, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_includes response.parsed_body["data"]["swingTypes"].map { |swing_type| swing_type["name"] }, swing_types(:full).name
  end

  test "contact types endpoint returns contact type options" do
    sign_in_existing_user

    get contact_types_path, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_includes response.parsed_body["data"]["contactTypes"].map { |contact_type| contact_type["name"] }, contact_types(:center).name
  end

  test "launch directions endpoint returns launch direction options" do
    sign_in_existing_user

    get launch_directions_path, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_includes response.parsed_body["data"]["launchDirections"].map { |launch_direction| launch_direction["name"] }, launch_directions(:straight).name
  end

  test "ball flights endpoint returns ball flight options" do
    sign_in_existing_user

    get ball_flights_path, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_includes response.parsed_body["data"]["ballFlights"].map { |ball_flight| ball_flight["name"] }, ball_flights(:draw).name
  end

  test "shot outcomes endpoint returns shot outcome options" do
    sign_in_existing_user

    get shot_outcomes_path, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_includes response.parsed_body["data"]["shotOutcomes"].map { |shot_outcome| shot_outcome["name"] }, shot_outcomes(:green).name
  end

  test "shot results endpoint returns shot result options" do
    sign_in_existing_user

    get shot_results_path, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_includes response.parsed_body["data"]["shotResults"].map { |shot_result| shot_result["name"] }, shot_results(:good).name
  end

  test "round bag clubs endpoint returns clubs from the default bag in type and numeric order" do
    sign_in_existing_user

    get round_bag_clubs_path(rounds(:existing_round).external_id), as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal [ "Dr", "3w", "3h", "5i", "7i", "52w", "P" ], response.parsed_body["data"]["clubs"].map { |club| club["shortName"] }
  end

  test "round routes require authentication" do
    get new_round_path
    assert_redirected_to sign_in_path

    get new_round_course_select_path, params: { query: "Pebble" }
    assert_redirected_to sign_in_path

    get round_tee_select_path, params: { course_external_id: courses(:pebble).external_id }
    assert_redirected_to sign_in_path

    get round_hole_tee_path(rounds(:existing_round).external_id), params: { hole_number: 1 }
    assert_redirected_to sign_in_path

    get round_bag_clubs_path(rounds(:existing_round).external_id)
    assert_redirected_to sign_in_path

    get lie_types_path
    assert_redirected_to sign_in_path

    get swing_types_path
    assert_redirected_to sign_in_path

    get contact_types_path
    assert_redirected_to sign_in_path

    get launch_directions_path
    assert_redirected_to sign_in_path

    get ball_flights_path
    assert_redirected_to sign_in_path

    get shot_outcomes_path
    assert_redirected_to sign_in_path

    get shot_results_path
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
