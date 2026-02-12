class Round < ApplicationRecord
  belongs_to :user
  belongs_to :course
  belongs_to :tee
  belongs_to :bag

  has_many :hole_reports, dependent: :destroy
end
