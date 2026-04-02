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

  test "round scorecard endpoint precreates hole reports for entered holes" do
    sign_in_existing_user

    created_round = nil
    assert_difference "Round.count", 1 do
      post rounds_path, params: {
        course_external_id: courses(:pebble).external_id,
        tee_external_id: tees(:blue_tee).external_id,
        played_on: "2026-02-01"
      }
      created_round = Round.order(:created_at).last
    end

    assert_difference "HoleReport.count", 1 do
      patch round_scorecard_path(created_round.external_id), params: {
        score_entries: [
          {
            hole_number: 1,
            score: 6
          }
        ]
      }, as: :json
    end

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal [ 1 ], response.parsed_body["data"]["holeNumbers"]
    assert_equal 6, created_round.hole_reports.joins(:hole).find_by(holes: { name: "1" }).score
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

  test "mental focuses endpoint returns mental focus options" do
    sign_in_existing_user

    get mental_focuses_path, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal [ mental_focuses(:focused).name, mental_focuses(:committed).name ], response.parsed_body["data"]["mentalFocuses"].map { |mental_focus| mental_focus["name"] }
  end

  test "round bag clubs endpoint returns clubs from the default bag in type and numeric order" do
    sign_in_existing_user

    get round_bag_clubs_path(rounds(:existing_round).external_id), as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal [ "Dr", "3w", "3h", "5i", "7i", "52w", "P" ], response.parsed_body["data"]["clubs"].map { |club| club["shortName"] }
  end

  test "create shot endpoint stores shot report and returns saved shot" do
    sign_in_existing_user

    assert_difference "ShotReport.count", 1 do
      post round_shots_path(rounds(:existing_round).external_id), params: {
        hole_number: 1,
        lie_type_id: lie_types(:fairway).id,
        club_id: clubs(:seven_iron).id,
        swing_type_id: swing_types(:full).id,
        contact_type_id: contact_types(:center).id,
        launch_direction_id: launch_directions(:straight).id,
        ball_flight_id: ball_flights(:draw).id,
        shot_outcome_id: shot_outcomes(:green).id,
        shot_result_id: shot_results(:good).id,
        mental_focus_id: mental_focuses(:committed).id
      }, as: :json
    end

    assert_response :created
    assert_equal "success", response.parsed_body["status"]
    assert_equal 2, response.parsed_body["data"]["shot"]["shotNumber"]
    assert_equal "7i", response.parsed_body["data"]["shot"]["clubName"]
    assert_equal "Good", response.parsed_body["data"]["shot"]["shotResultName"]
    assert_equal "Committed", response.parsed_body["data"]["shot"]["mentalFocusName"]
  end

  test "create shot endpoint requires confirmation when shot exceeds entered hole score" do
    sign_in_existing_user

    created_round = nil
    assert_difference "Round.count", 1 do
      post rounds_path, params: {
        course_external_id: courses(:pebble).external_id,
        tee_external_id: tees(:blue_tee).external_id,
        played_on: "2026-02-01"
      }
      created_round = Round.order(:created_at).last
    end

    patch round_scorecard_path(created_round.external_id), params: {
      score_entries: [
        {
          hole_number: 1,
          score: 1
        }
      ]
    }, as: :json
    assert_response :success

    assert_difference "ShotReport.count", 1 do
      post round_shots_path(created_round.external_id), params: {
        hole_number: 1,
        lie_type_id: lie_types(:fairway).id,
        club_id: clubs(:seven_iron).id,
        swing_type_id: swing_types(:full).id,
        contact_type_id: contact_types(:center).id,
        launch_direction_id: launch_directions(:straight).id,
        ball_flight_id: ball_flights(:draw).id,
        shot_outcome_id: shot_outcomes(:green).id,
        shot_result_id: shot_results(:good).id
      }, as: :json
    end
    assert_response :created

    assert_no_difference "ShotReport.count" do
      post round_shots_path(created_round.external_id), params: {
        hole_number: 1,
        lie_type_id: lie_types(:fairway).id,
        club_id: clubs(:seven_iron).id,
        swing_type_id: swing_types(:full).id,
        contact_type_id: contact_types(:center).id,
        launch_direction_id: launch_directions(:straight).id,
        ball_flight_id: ball_flights(:draw).id,
        shot_outcome_id: shot_outcomes(:green).id,
        shot_result_id: shot_results(:good).id
      }, as: :json
      assert_response :unprocessable_content
    end

    assert_equal "fail", response.parsed_body["status"]
    assert_equal true, response.parsed_body["data"]["requiresScoreIncreaseConfirmation"]
    assert_equal 1, response.parsed_body["data"]["currentScore"]
    assert_equal 2, response.parsed_body["data"]["nextScore"]

    assert_difference "ShotReport.count", 1 do
      post round_shots_path(created_round.external_id), params: {
        hole_number: 1,
        lie_type_id: lie_types(:fairway).id,
        club_id: clubs(:seven_iron).id,
        swing_type_id: swing_types(:full).id,
        contact_type_id: contact_types(:center).id,
        launch_direction_id: launch_directions(:straight).id,
        ball_flight_id: ball_flights(:draw).id,
        shot_outcome_id: shot_outcomes(:green).id,
        shot_result_id: shot_results(:good).id,
        allow_score_increase: true
      }, as: :json
    end
    assert_response :created
    assert_equal 2, created_round.hole_reports.joins(:hole).find_by(holes: { name: "1" }).score
  end

  test "update shot endpoint updates an existing shot report" do
    sign_in_existing_user

    patch round_shot_path(rounds(:existing_round).external_id, shot_reports(:opening_shot).id), params: {
      lie_type_id: lie_types(:fairway).id,
      club_id: clubs(:driver).id,
      swing_type_id: swing_types(:full).id,
      contact_type_id: contact_types(:center).id,
      launch_direction_id: launch_directions(:straight).id,
      ball_flight_id: ball_flights(:draw).id,
      shot_outcome_id: shot_outcomes(:green).id,
      shot_result_id: shot_results(:good).id
    }, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal shot_reports(:opening_shot).id, response.parsed_body["data"]["shot"]["id"]
    assert_equal "Dr", response.parsed_body["data"]["shot"]["clubName"]
  end

  test "delete shot endpoint removes shot report" do
    sign_in_existing_user

    second_shot = nil
    assert_difference "ShotReport.count", 1 do
      post round_shots_path(rounds(:existing_round).external_id), params: {
        hole_number: 1,
        lie_type_id: lie_types(:fairway).id,
        club_id: clubs(:driver).id,
        swing_type_id: swing_types(:full).id,
        contact_type_id: contact_types(:center).id,
        launch_direction_id: launch_directions(:straight).id,
        ball_flight_id: ball_flights(:draw).id,
        shot_outcome_id: shot_outcomes(:green).id,
        shot_result_id: shot_results(:good).id
      }, as: :json
      second_shot = ShotReport.order(:id).last
    end

    assert_difference "ShotReport.count", -1 do
      delete round_shot_path(rounds(:existing_round).external_id, shot_reports(:opening_shot).id), as: :json
    end

    assert_response :success
    assert_equal "success", response.parsed_body["status"]
    assert_equal shot_reports(:opening_shot).id, response.parsed_body["data"]["shotId"]

    second_shot.reload
    assert_equal 1, second_shot.shot_number
  end

  test "reorder shot endpoint updates shot order for a hole" do
    sign_in_existing_user

    second_shot = nil
    assert_difference "ShotReport.count", 1 do
      post round_shots_path(rounds(:existing_round).external_id), params: {
        hole_number: 1,
        lie_type_id: lie_types(:fairway).id,
        club_id: clubs(:driver).id,
        swing_type_id: swing_types(:full).id,
        contact_type_id: contact_types(:center).id,
        launch_direction_id: launch_directions(:straight).id,
        ball_flight_id: ball_flights(:draw).id,
        shot_outcome_id: shot_outcomes(:green).id,
        shot_result_id: shot_results(:good).id
      }, as: :json
      second_shot = ShotReport.order(:id).last
    end

    patch round_shot_order_path(rounds(:existing_round).external_id), params: {
      hole_number: 1,
      shot_ids: [ second_shot.id, shot_reports(:opening_shot).id ]
    }, as: :json

    assert_response :success
    assert_equal "success", response.parsed_body["status"]

    shot_reports(:opening_shot).reload
    second_shot.reload
    assert_equal 2, shot_reports(:opening_shot).shot_number
    assert_equal 1, second_shot.shot_number
  end

  test "round show includes persisted holes and shots in inertia props" do
    sign_in_existing_user

    get round_path(rounds(:existing_round).external_id)

    assert_response :success
    assert_includes @response.body, "\"scorecardHoles\":[{"
    assert_includes @response.body, "\"score\":4"
    assert_includes @response.body, "\"holes\":[{"
    assert_includes @response.body, "\"number\":1"
    assert_includes @response.body, "\"shotNumber\":1"
    assert_includes @response.body, "\"clubName\":\"7i\""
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

    post round_shots_path(rounds(:existing_round).external_id)
    assert_redirected_to sign_in_path

    patch round_shot_path(rounds(:existing_round).external_id, shot_reports(:opening_shot).id)
    assert_redirected_to sign_in_path

    delete round_shot_path(rounds(:existing_round).external_id, shot_reports(:opening_shot).id)
    assert_redirected_to sign_in_path

    patch round_shot_order_path(rounds(:existing_round).external_id)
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
