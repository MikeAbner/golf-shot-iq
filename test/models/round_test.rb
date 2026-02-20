require "test_helper"

class RoundTest < ActiveSupport::TestCase
  test "sets tee type from user default on create" do
    round = Round.create!(
      user: users(:existing_user),
      course: courses(:pebble),
      tee: tees(:white_tee),
      bag: bags(:weekend_bag)
    )

    assert_equal "mens", round.tee_type
    assert round.external_id.present?
  end

  test "keeps explicitly provided tee type" do
    round = Round.create!(
      user: users(:existing_user),
      course: courses(:pebble),
      tee: tees(:white_tee),
      bag: bags(:weekend_bag),
      tee_type: "mens"
    )

    assert_equal "mens", round.tee_type
  end
end
