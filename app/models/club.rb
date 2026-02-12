class Club < ApplicationRecord
  belongs_to :club_type
  has_and_belongs_to_many :bags, join_table: :bags_clubs
  has_many :shot_reports, dependent: :nullify

  validates :name, presence: true, uniqueness: { scope: :club_type_id, case_sensitive: false }
end
