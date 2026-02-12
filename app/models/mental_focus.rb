class MentalFocus < ApplicationRecord
  self.table_name = "mental_focuses"

  has_many :shot_reports, dependent: :nullify

  validates :name, presence: true, uniqueness: { case_sensitive: false }
end
