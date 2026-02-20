class Course < ApplicationRecord
  include HasExternalId

  MEASUREMENT_TYPES = ["yards", "meters"].freeze

  has_many :tees, dependent: :destroy
  has_many :holes, dependent: :destroy
  has_many :rounds, dependent: :restrict_with_error

  validates :external_id, presence: true, uniqueness: true
  validates :hole_count, presence: true, numericality: { only_integer: true, greater_than: 0 }
  validates :measurement_type, presence: true, inclusion: { in: MEASUREMENT_TYPES }
end
