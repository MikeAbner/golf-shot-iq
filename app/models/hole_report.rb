class HoleReport < ApplicationRecord
  belongs_to :round
  belongs_to :hole

  has_many :shot_reports, dependent: :destroy

  validates :score, presence: true, numericality: { only_integer: true, greater_than: 0 }

  def par
    hole.mens_par || hole.womens_par
  end

  def index
    hole.mens_index || hole.womens_index
  end

  def length
    holes_tee = HolesTee.find_by(hole_id: hole_id, tee_id: round.tee_id)
    return if holes_tee.blank?

    holes_tee.length
  end
end
