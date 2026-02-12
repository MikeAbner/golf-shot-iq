class HolesTee < ApplicationRecord
  self.table_name = "holes_tees"

  belongs_to :hole
  belongs_to :tee

  validates :length, presence: true, numericality: { only_integer: true, greater_than: 0 }
end
