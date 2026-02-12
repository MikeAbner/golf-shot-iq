class ClubType < ApplicationRecord
  has_many :clubs, dependent: :restrict_with_error

  validates :name, presence: true, uniqueness: { case_sensitive: false }
end
