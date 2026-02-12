class AddTeeTypeToUsersAndRounds < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :default_tee_type, :string, null: false, default: "mens"
    add_column :rounds, :tee_type, :string, null: false, default: "mens"

    add_check_constraint :users,
                         "default_tee_type IN ('mens', 'womens')",
                         name: "users_default_tee_type_check"

    add_check_constraint :rounds,
                         "tee_type IN ('mens', 'womens')",
                         name: "rounds_tee_type_check"
  end
end
