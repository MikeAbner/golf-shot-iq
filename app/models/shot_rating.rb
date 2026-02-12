class ShotRating < ApplicationRecord
  has_many :user_shot_reports,
           class_name: "ShotReport",
           foreign_key: :user_shot_rating_id,
           dependent: :nullify,
           inverse_of: :user_shot_rating
  has_many :system_shot_reports,
           class_name: "ShotReport",
           foreign_key: :system_shot_rating_id,
           dependent: :nullify,
           inverse_of: :system_shot_rating

  validates :name, presence: true, uniqueness: { case_sensitive: false }
end
