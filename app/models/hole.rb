class Hole < ApplicationRecord
  belongs_to :course
  has_many :hole_reports, dependent: :restrict_with_error
  has_many :holes_tees, dependent: :destroy
  has_many :tees, through: :holes_tees

  validates :name, presence: true, uniqueness: { scope: :course_id }
end
