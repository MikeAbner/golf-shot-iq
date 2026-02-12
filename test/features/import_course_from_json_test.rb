require "test_helper"

class ImportCourseFromJsonTest < ActiveSupport::TestCase
  test "imports course, holes, tees, and hole lengths from json hash" do
    payload = {
      "courseID" => "course-api-001",
      "courseName" => "Pebble Beach",
      "address" => "1700 17 Mile Drive",
      "city" => "Pebble Beach",
      "state" => "CA",
      "country" => "USA",
      "postalCode" => "93953",
      "latitude" => "36.5696553",
      "longitude" => "-121.9497555",
      "website" => "https://www.pebblebeach.com/golf/pebble-beach-golf-links",
      "telephone" => "+1 831-574-5609",
      "numHoles" => "3",
      "measure" => "y",
      "parsMen" => [4, 5, 3],
      "indexesMen" => [6, 2, 12],
      "parsWomen" => [4, 5, 3],
      "indexesWomen" => [8, 4, 10],
      "tees" => [
        {
          "teeID" => "tee-blue",
          "teeName" => "Blue",
          "teeColor" => "#00CCFF",
          "courseRatingMen" => 74.9,
          "slopeMen" => 144,
          "courseRatingWomen" => "",
          "slopeWomen" => "",
          "courseRatingMenFront9" => 74.2,
          "courseRatingMenBack9" => 75.6,
          "slopeMenFront9" => 141,
          "slopeMenBack9" => 147,
          "courseRatingWomenFront9" => "",
          "courseRatingWomenBack9" => "",
          "slopeWomenFront9" => "",
          "slopeWomenBack9" => "",
          "length1" => 378,
          "length2" => 509,
          "length3" => 397
        },
        {
          "teeID" => "tee-gold",
          "teeName" => "Gold",
          "teeColor" => "#CCCC00",
          "length1" => 349,
          "length2" => 491,
          "length3" => 381
        }
      ]
    }

    result = ImportCourseFromJson.call(json_data: payload)

    assert result.success?

    course = Course.find_by!(external_id: "course-api-001")
    tee = course.tees.find_by!(external_id: "tee-blue")
    second_tee = course.tees.find_by!(external_id: "tee-gold")
    hole_1 = course.holes.find_by!(name: "1")
    hole_2 = course.holes.find_by!(name: "2")

    assert_equal "yards", course.measurement_type
    assert_equal 3, course.hole_count
    assert_equal "Pebble Beach", course.name
    assert_equal "1700 17 Mile Drive", course.address
    assert_equal "Pebble Beach", course.city
    assert_equal "CA", course.state
    assert_equal "USA", course.country
    assert_equal "93953", course.postal_code
    assert_equal BigDecimal("36.5696553"), course.latitude
    assert_equal BigDecimal("-121.9497555"), course.longitude
    assert_equal "https://www.pebblebeach.com/golf/pebble-beach-golf-links", course.website
    assert_equal "+1 831-574-5609", course.telephone
    assert_equal 3, course.holes.count
    assert_equal 1, tee.display_order
    assert_equal 2, second_tee.display_order
    assert_equal "Blue", tee.name
    assert_equal BigDecimal("74.9"), tee.mens_course_rating
    assert_nil tee.womens_course_rating
    assert_equal 4, hole_1.mens_par
    assert_equal 2, hole_2.mens_index
    assert_equal 378, HolesTee.find_by!(hole: hole_1, tee: tee).length
    assert_equal 509, HolesTee.find_by!(hole: hole_2, tee: tee).length
  end

  test "supports JSON string payload and updates existing records" do
    payload = {
      "courseID" => "course-api-001",
      "courseName" => "Pebble Beach Updated",
      "address" => "1 Updated Lane",
      "city" => "Monterey",
      "state" => "CA",
      "country" => "USA",
      "postalCode" => "93940",
      "latitude" => "36.6000000",
      "longitude" => "-121.9000000",
      "website" => "https://example.com/updated-course",
      "telephone" => "+1 831-000-0000",
      "numHoles" => "2",
      "measure" => "m",
      "parsMen" => [4, 4],
      "indexesMen" => [10, 6],
      "parsWomen" => [4, 4],
      "indexesWomen" => [12, 8],
      "tees" => [
        {
          "teeID" => "tee-blue",
          "teeName" => "Blue Updated",
          "teeColor" => "#112233",
          "length1" => 300,
          "length2" => 320
        }
      ]
    }

    first_result = ImportCourseFromJson.call(json_data: payload)
    second_result = ImportCourseFromJson.call(json_data: payload.to_json)

    assert first_result.success?
    assert second_result.success?

    course = Course.find_by!(external_id: "course-api-001")
    tee = course.tees.find_by!(external_id: "tee-blue")

    assert_equal "meters", course.measurement_type
    assert_equal 2, course.hole_count
    assert_equal "Pebble Beach Updated", course.name
    assert_equal "1 Updated Lane", course.address
    assert_equal "Monterey", course.city
    assert_equal "93940", course.postal_code
    assert_equal BigDecimal("36.6000000"), course.latitude
    assert_equal BigDecimal("-121.9000000"), course.longitude
    assert_equal "https://example.com/updated-course", course.website
    assert_equal "+1 831-000-0000", course.telephone
    assert_equal "Blue Updated", tee.name
    assert_equal 1, tee.display_order
    assert_equal 2, course.holes.count
  end

  test "fails when required fields are missing" do
    result = ImportCourseFromJson.call(json_data: { "measure" => "y" })

    assert_not result.success?
    assert_equal "courseID is required", result.error
  end
end
