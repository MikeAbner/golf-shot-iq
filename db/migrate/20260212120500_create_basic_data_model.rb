class CreateBasicDataModel < ActiveRecord::Migration[8.1]
  def change
    create_table :club_types do |t|
      t.string :name, null: false

      t.timestamps
    end
    add_index :club_types, :name, unique: true

    create_table :clubs do |t|
      t.references :club_type, null: false, foreign_key: true
      t.string :name, null: false

      t.timestamps
    end
    add_index :clubs, [:club_type_id, :name], unique: true

    create_table :bags do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false

      t.timestamps
    end
    add_index :bags, [:user_id, :name], unique: true

    create_table :bags_clubs, id: false do |t|
      t.references :bag, null: false, foreign_key: true
      t.references :club, null: false, foreign_key: true
    end
    add_index :bags_clubs, [:bag_id, :club_id], unique: true

    create_table :courses do |t|
      t.string :external_id, null: false
      t.string :name
      t.string :address
      t.string :city
      t.string :state
      t.string :country
      t.string :postal_code
      t.decimal :latitude, precision: 10, scale: 7
      t.decimal :longitude, precision: 10, scale: 7
      t.string :website
      t.string :telephone
      t.integer :hole_count, null: false
      t.string :measurement_type, null: false

      t.timestamps
    end
    add_index :courses, :external_id, unique: true
    add_check_constraint :courses, "measurement_type IN ('yards', 'meters')", name: "courses_measurement_type_check"

    create_table :tees do |t|
      t.references :course, null: false, foreign_key: true
      t.string :external_id, null: false
      t.string :name, null: false
      t.integer :display_order
      t.string :color
      t.decimal :mens_course_rating, precision: 4, scale: 1
      t.integer :mens_slope_rating
      t.decimal :womens_course_rating, precision: 4, scale: 1
      t.integer :womens_slope_rating
      t.decimal :mens_front_9_course_rating, precision: 4, scale: 1
      t.decimal :mens_back_9_course_rating, precision: 4, scale: 1
      t.integer :mens_front_9_slope_rating
      t.integer :mens_back_9_slope_rating
      t.decimal :womens_front_9_course_rating, precision: 4, scale: 1
      t.decimal :womens_back_9_course_rating, precision: 4, scale: 1
      t.integer :womens_front_9_slope_rating
      t.integer :womens_back_9_slope_rating

      t.timestamps
    end
    add_index :tees, [:course_id, :external_id], unique: true

    create_table :holes do |t|
      t.references :course, null: false, foreign_key: true
      t.string :name, null: false
      t.integer :mens_par
      t.integer :mens_index
      t.integer :womens_par
      t.integer :womens_index

      t.timestamps
    end
    add_index :holes, [:course_id, :name], unique: true

    create_table :holes_tees, id: false do |t|
      t.references :hole, null: false, foreign_key: true
      t.references :tee, null: false, foreign_key: true
      t.integer :length, null: false
    end
    add_index :holes_tees, [:hole_id, :tee_id], unique: true

    create_table :swing_types do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :swing_types, :name, unique: true

    create_table :lie_types do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :lie_types, :name, unique: true

    create_table :contact_types do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :contact_types, :name, unique: true

    create_table :launch_directions do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :launch_directions, :name, unique: true

    create_table :ball_flights do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :ball_flights, :name, unique: true

    create_table :shot_outcomes do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :shot_outcomes, :name, unique: true

    create_table :shot_results do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :shot_results, :name, unique: true

    create_table :mental_focuses do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :mental_focuses, :name, unique: true

    create_table :shot_ratings do |t|
      t.string :name, null: false
      t.integer :display_order

      t.timestamps
    end
    add_index :shot_ratings, :name, unique: true

    create_table :rounds do |t|
      t.references :user, null: false, foreign_key: true
      t.references :course, null: false, foreign_key: true
      t.references :tee, null: false, foreign_key: true
      t.references :bag, null: false, foreign_key: true

      t.timestamps
    end

    create_table :hole_reports do |t|
      t.references :round, null: false, foreign_key: true
      t.references :hole, null: false, foreign_key: true
      t.integer :score, null: false

      t.timestamps
    end
    add_index :hole_reports, [:round_id, :hole_id], unique: true

    create_table :shot_reports do |t|
      t.references :hole_report, null: false, foreign_key: true
      t.integer :shot_number, null: false
      t.references :club, foreign_key: true
      t.references :swing_type, foreign_key: true
      t.references :lie_type, foreign_key: true
      t.references :contact_type, foreign_key: true
      t.references :launch_direction, foreign_key: true
      t.references :ball_flight, foreign_key: true
      t.references :shot_outcome, foreign_key: true
      t.references :shot_result, foreign_key: true
      t.references :mental_focus, foreign_key: { to_table: :mental_focuses }
      t.references :user_shot_rating, foreign_key: { to_table: :shot_ratings }
      t.references :system_shot_rating, foreign_key: { to_table: :shot_ratings }

      t.timestamps
    end
    add_index :shot_reports, [:hole_report_id, :shot_number], unique: true
  end
end
