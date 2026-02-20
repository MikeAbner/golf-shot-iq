class AddPlayedOnToRounds < ActiveRecord::Migration[8.1]
  def change
    add_column :rounds, :played_on, :date
  end
end
