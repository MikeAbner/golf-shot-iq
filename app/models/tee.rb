class Tee < ApplicationRecord
  include HasExternalId

  belongs_to :course
  has_many :rounds, dependent: :restrict_with_error
  has_many :holes_tees, dependent: :destroy
  has_many :holes, through: :holes_tees

  validates :external_id, presence: true, uniqueness: { scope: :course_id }
  validates :name, presence: true
end
