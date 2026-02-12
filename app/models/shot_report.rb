class ShotReport < ApplicationRecord
  belongs_to :hole_report
  belongs_to :club, optional: true
  belongs_to :swing_type, optional: true
  belongs_to :lie_type, optional: true
  belongs_to :contact_type, optional: true
  belongs_to :launch_direction, optional: true
  belongs_to :ball_flight, optional: true
  belongs_to :shot_outcome, optional: true
  belongs_to :shot_result, optional: true
  belongs_to :mental_focus, optional: true
  belongs_to :user_shot_rating, class_name: "ShotRating", optional: true, inverse_of: :user_shot_reports
  belongs_to :system_shot_rating, class_name: "ShotRating", optional: true, inverse_of: :system_shot_reports

  validates :shot_number, presence: true, numericality: { only_integer: true, greater_than: 0 }
end
