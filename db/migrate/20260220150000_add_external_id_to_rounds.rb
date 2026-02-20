require "securerandom"

class AddExternalIdToRounds < ActiveRecord::Migration[8.1]
  def up
    add_column :rounds, :external_id, :string

    Round.reset_column_information
    Round.find_each do |round|
      round.update_columns(external_id: generate_external_id)
    end

    change_column_null :rounds, :external_id, false
    add_index :rounds, :external_id, unique: true
  end

  def down
    remove_index :rounds, :external_id
    remove_column :rounds, :external_id
  end

  private

  def generate_external_id
    new_id = nil
    loop do
      new_id = SecureRandom.alphanumeric
      break if !Round.exists?(external_id: new_id)
    end
    new_id
  end
end
