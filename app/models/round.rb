class Round < ApplicationRecord
  include HasExternalId

  belongs_to :user
  belongs_to :course
  belongs_to :tee
  belongs_to :bag

  has_many :hole_reports, dependent: :destroy

  before_validation :set_tee_type_from_user, on: :create
  validates :external_id, presence: true, uniqueness: true
  validates :tee_type, inclusion: { in: User::TEE_TYPES }

  private

  def set_tee_type_from_user
    if tee_type.blank? && user.present?
      self.tee_type = user.default_tee_type
    end
  end

end
