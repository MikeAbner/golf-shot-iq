require "digest"
require "securerandom"

class User < ApplicationRecord
  EMAIL_REGEX = URI::MailTo::EMAIL_REGEXP

  attr_accessor :password, :password_confirmation

  before_validation :normalize_email
  before_validation :ensure_external_id

  validates :external_id, presence: true, uniqueness: true
  validates :email, presence: { message: "Please fill out this field." }, format: { with: EMAIL_REGEX, allow_blank: true }, uniqueness: { case_sensitive: false }
  validates :password_digest, presence: true

  validate :password_presence_on_create
  validate :password_confirmation_presence_on_create
  validate :password_minimum_length
  validate :password_confirmation_matches

  def password=(plain_password)
    @password = plain_password

    if plain_password.present?
      salt = SecureRandom.hex(16)
      digest = Digest::SHA256.hexdigest("#{salt}--#{plain_password}")
      self.password_digest = "#{salt}$#{digest}"
    end
  end

  def authenticate(plain_password)
    return false if plain_password.blank?
    return false if password_digest.blank?

    salt, expected_digest = password_digest.split("$", 2)
    return false if salt.blank?
    return false if expected_digest.blank?

    provided_digest = Digest::SHA256.hexdigest("#{salt}--#{plain_password}")
    digest_matches = ActiveSupport::SecurityUtils.secure_compare(provided_digest, expected_digest)
    return false if !digest_matches

    self
  end

  private

  def normalize_email
    self.email = email.to_s.strip.downcase
  end

  def ensure_external_id
    if external_id.blank?
      self.external_id = SecureRandom.uuid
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
