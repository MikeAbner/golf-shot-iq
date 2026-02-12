class LaunchDirection < ApplicationRecord
  has_many :shot_reports, dependent: :nullify

  validates :name, presence: true, uniqueness: { case_sensitive: false }
end
