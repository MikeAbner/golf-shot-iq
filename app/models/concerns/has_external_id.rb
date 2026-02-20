require "securerandom"

module HasExternalId
  extend ActiveSupport::Concern

  included do
    before_validation :ensure_external_id, on: :create
  end

  private

  def ensure_external_id
    if external_id.blank?
      new_id = nil
      loop do
        new_id = SecureRandom.alphanumeric
        if !self.class.exists?(external_id: new_id)
          break
        end
      end

      self.external_id = new_id
    end
  end
end
