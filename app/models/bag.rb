class Bag < ApplicationRecord
  belongs_to :user
  has_and_belongs_to_many :clubs, join_table: :bags_clubs

  validates :name, presence: true, uniqueness: { scope: :user_id, case_sensitive: false }
end
