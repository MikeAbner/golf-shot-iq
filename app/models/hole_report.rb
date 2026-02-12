class HoleReport < ApplicationRecord
  belongs_to :round
  belongs_to :hole

  has_many :shot_reports, dependent: :destroy

  validates :score, presence: true, numericality: { only_integer: true, greater_than: 0 }
end
