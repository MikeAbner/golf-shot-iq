class LaunchDirection < ApplicationRecord
  has_many :shot_reports, dependent: :nullify

  default_scope { order(:display_order, :name) }

  validates :name, presence: true, uniqueness: { case_sensitive: false }
end
