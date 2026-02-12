require "securerandom"

class User < ApplicationRecord
  EMAIL_REGEX = URI::MailTo::EMAIL_REGEXP
  TEE_TYPES = ["mens", "womens"].freeze

  has_secure_password validations: false
  has_many :bags, dependent: :destroy
  has_many :rounds, dependent: :destroy

  before_validation :normalize_email
  before_validation :ensure_external_id

  validates :external_id, presence: true, uniqueness: true
  validates :email, presence: { message: "Please fill out this field." }, format: { with: EMAIL_REGEX, allow_blank: true }, uniqueness: { case_sensitive: false }
  validates :default_tee_type, inclusion: { in: TEE_TYPES }

  validate :password_presence_on_create
  validate :password_confirmation_presence_on_create
  validate :password_minimum_length
  validate :password_confirmation_matches

  private

  def normalize_email
    self.email = email.to_s.strip.downcase
  end

  def ensure_external_id
    if external_id.blank?
      new_id = nil
      loop do
        new_id = SecureRandom.alphanumeric
        break unless self.class.exists?(external_id: new_id)
      end

      self.external_id = new_id
    end
  end

  def password_presence_on_create
    if new_record? && password.blank?
      errors.add(:password, "Please fill out this field.")
    end
  end

  def password_confirmation_presence_on_create
    if new_record? && password_confirmation.blank?
      errors.add(:password_confirmation, "Please fill out this field.")
    end
  end

  def password_minimum_length
    if password.present? && password.length < 8
      errors.add(:password, "must be at least 8 characters")
    end
  end

  def password_confirmation_matches
    return if password_confirmation.blank?
    return if password == password_confirmation

    errors.add(:password_confirmation, "does not match password")
  end
end
