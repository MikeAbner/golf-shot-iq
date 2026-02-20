require "test_helper"

class BasicDataModelTest < ActiveSupport::TestCase
  test "links round, hole, and shot reporting models together" do
    user = users(:existing_user)
    bag = bags(:weekend_bag)
    club = clubs(:seven_iron)
    tee = tees(:blue_tee)
    hole = holes(:hole_one)
    round = rounds(:existing_round)
    hole_report = hole_reports(:existing_hole_report)
    shot_report = shot_reports(:opening_shot)
    shot_rating = shot_ratings(:great)

    assert_includes user.bags, bag
    assert_includes user.rounds, round
    assert_includes bag.clubs, club
    assert_includes tee.holes, hole
    assert_includes hole.tees, tee
    assert_equal shot_report, hole_report.shot_reports.first
    assert_equal shot_report, shot_rating.user_shot_reports.first
    assert_equal shot_report, shot_rating.system_shot_reports.first
  end

  test "course enforces measurement types" do
    invalid_course = Course.new(external_id: "course-invalid", hole_count: 9, measurement_type: "feet")

    assert_not invalid_course.valid?
    assert_includes invalid_course.errors[:measurement_type], "is not included in the list"
  end

  test "course and tee auto-generate external ids on create" do
    course = Course.create!(
      hole_count: 9,
      measurement_type: "yards",
      name: "Auto External Course"
    )
    tee = Tee.create!(
      course: course,
      name: "Auto External Tee"
    )

    assert course.external_id.present?
    assert tee.external_id.present?
  end

  test "lookup tables enforce unique names" do
    duplicate = ClubType.new(name: club_types(:wedge).name)

    assert_not duplicate.valid?
    assert_includes duplicate.errors[:name], "has already been taken"
  end

  test "hole report exposes par index and tee length helpers" do
    hole_report = hole_reports(:white_tee_hole_report)

    assert_equal 4, hole_report.par
    assert_equal 8, hole_report.index
    assert_equal 365, hole_report.length
  end
end
