# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_02_21_100000) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "bags", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["user_id", "name"], name: "index_bags_on_user_id_and_name", unique: true
    t.index ["user_id"], name: "index_bags_on_user_id"
  end

  create_table "bags_clubs", id: false, force: :cascade do |t|
    t.bigint "bag_id", null: false
    t.bigint "club_id", null: false
    t.index ["bag_id", "club_id"], name: "index_bags_clubs_on_bag_id_and_club_id", unique: true
    t.index ["bag_id"], name: "index_bags_clubs_on_bag_id"
    t.index ["club_id"], name: "index_bags_clubs_on_club_id"
  end

  create_table "ball_flights", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_ball_flights_on_name", unique: true
  end

  create_table "club_types", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_club_types_on_name", unique: true
  end

  create_table "clubs", force: :cascade do |t|
    t.bigint "club_type_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.string "short_name"
    t.datetime "updated_at", null: false
    t.index ["club_type_id", "name"], name: "index_clubs_on_club_type_id_and_name", unique: true
    t.index ["club_type_id"], name: "index_clubs_on_club_type_id"
  end

  create_table "contact_types", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_contact_types_on_name", unique: true
  end

  create_table "courses", force: :cascade do |t|
    t.string "address"
    t.string "city"
    t.string "country"
    t.datetime "created_at", null: false
    t.string "external_id", null: false
    t.integer "hole_count", null: false
    t.decimal "latitude", precision: 10, scale: 7
    t.decimal "longitude", precision: 10, scale: 7
    t.string "measurement_type", null: false
    t.string "name"
    t.string "postal_code"
    t.string "state"
    t.string "telephone"
    t.datetime "updated_at", null: false
    t.string "website"
    t.index ["external_id"], name: "index_courses_on_external_id", unique: true
    t.check_constraint "measurement_type::text = ANY (ARRAY['yards'::character varying, 'meters'::character varying]::text[])", name: "courses_measurement_type_check"
  end

  create_table "hole_reports", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.bigint "hole_id", null: false
    t.bigint "round_id", null: false
    t.integer "score", null: false
    t.datetime "updated_at", null: false
    t.index ["hole_id"], name: "index_hole_reports_on_hole_id"
    t.index ["round_id", "hole_id"], name: "index_hole_reports_on_round_id_and_hole_id", unique: true
    t.index ["round_id"], name: "index_hole_reports_on_round_id"
  end

  create_table "holes", force: :cascade do |t|
    t.bigint "course_id", null: false
    t.datetime "created_at", null: false
    t.integer "mens_index"
    t.integer "mens_par"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.integer "womens_index"
    t.integer "womens_par"
    t.index ["course_id", "name"], name: "index_holes_on_course_id_and_name", unique: true
    t.index ["course_id"], name: "index_holes_on_course_id"
  end

  create_table "holes_tees", id: false, force: :cascade do |t|
    t.bigint "hole_id", null: false
    t.integer "length", null: false
    t.bigint "tee_id", null: false
    t.index ["hole_id", "tee_id"], name: "index_holes_tees_on_hole_id_and_tee_id", unique: true
    t.index ["hole_id"], name: "index_holes_tees_on_hole_id"
    t.index ["tee_id"], name: "index_holes_tees_on_tee_id"
  end

  create_table "launch_directions", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_launch_directions_on_name", unique: true
  end

  create_table "lie_types", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_lie_types_on_name", unique: true
  end

  create_table "mental_focuses", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_mental_focuses_on_name", unique: true
  end

  create_table "rounds", force: :cascade do |t|
    t.bigint "bag_id", null: false
    t.bigint "course_id", null: false
    t.datetime "created_at", null: false
    t.string "external_id", null: false
    t.date "played_on"
    t.bigint "tee_id", null: false
    t.string "tee_type", default: "mens", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["bag_id"], name: "index_rounds_on_bag_id"
    t.index ["course_id"], name: "index_rounds_on_course_id"
    t.index ["external_id"], name: "index_rounds_on_external_id", unique: true
    t.index ["tee_id"], name: "index_rounds_on_tee_id"
    t.index ["user_id"], name: "index_rounds_on_user_id"
    t.check_constraint "tee_type::text = ANY (ARRAY['mens'::character varying, 'womens'::character varying]::text[])", name: "rounds_tee_type_check"
  end

  create_table "shot_outcomes", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_shot_outcomes_on_name", unique: true
  end

  create_table "shot_ratings", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_shot_ratings_on_name", unique: true
  end

  create_table "shot_reports", force: :cascade do |t|
    t.bigint "ball_flight_id"
    t.bigint "club_id"
    t.bigint "contact_type_id"
    t.datetime "created_at", null: false
    t.bigint "hole_report_id", null: false
    t.bigint "launch_direction_id"
    t.bigint "lie_type_id"
    t.bigint "mental_focus_id"
    t.integer "shot_number", null: false
    t.bigint "shot_outcome_id"
    t.bigint "shot_result_id"
    t.bigint "swing_type_id"
    t.bigint "system_shot_rating_id"
    t.datetime "updated_at", null: false
    t.bigint "user_shot_rating_id"
    t.index ["ball_flight_id"], name: "index_shot_reports_on_ball_flight_id"
    t.index ["club_id"], name: "index_shot_reports_on_club_id"
    t.index ["contact_type_id"], name: "index_shot_reports_on_contact_type_id"
    t.index ["hole_report_id", "shot_number"], name: "index_shot_reports_on_hole_report_id_and_shot_number", unique: true
    t.index ["hole_report_id"], name: "index_shot_reports_on_hole_report_id"
    t.index ["launch_direction_id"], name: "index_shot_reports_on_launch_direction_id"
    t.index ["lie_type_id"], name: "index_shot_reports_on_lie_type_id"
    t.index ["mental_focus_id"], name: "index_shot_reports_on_mental_focus_id"
    t.index ["shot_outcome_id"], name: "index_shot_reports_on_shot_outcome_id"
    t.index ["shot_result_id"], name: "index_shot_reports_on_shot_result_id"
    t.index ["swing_type_id"], name: "index_shot_reports_on_swing_type_id"
    t.index ["system_shot_rating_id"], name: "index_shot_reports_on_system_shot_rating_id"
    t.index ["user_shot_rating_id"], name: "index_shot_reports_on_user_shot_rating_id"
  end

  create_table "shot_results", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_shot_results_on_name", unique: true
  end

  create_table "swing_types", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_swing_types_on_name", unique: true
  end

  create_table "tees", force: :cascade do |t|
    t.string "color"
    t.bigint "course_id", null: false
    t.datetime "created_at", null: false
    t.integer "display_order"
    t.string "external_id", null: false
    t.decimal "mens_back_9_course_rating", precision: 4, scale: 1
    t.integer "mens_back_9_slope_rating"
    t.decimal "mens_course_rating", precision: 4, scale: 1
    t.decimal "mens_front_9_course_rating", precision: 4, scale: 1
    t.integer "mens_front_9_slope_rating"
    t.integer "mens_slope_rating"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.decimal "womens_back_9_course_rating", precision: 4, scale: 1
    t.integer "womens_back_9_slope_rating"
    t.decimal "womens_course_rating", precision: 4, scale: 1
    t.decimal "womens_front_9_course_rating", precision: 4, scale: 1
    t.integer "womens_front_9_slope_rating"
    t.integer "womens_slope_rating"
    t.index ["course_id", "external_id"], name: "index_tees_on_course_id_and_external_id", unique: true
    t.index ["course_id"], name: "index_tees_on_course_id"
  end

  create_table "users", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "default_tee_type", default: "mens", null: false
    t.string "email", null: false
    t.string "external_id", null: false
    t.string "password_digest", null: false
    t.datetime "updated_at", null: false
    t.index "lower((email)::text)", name: "index_users_on_lower_email", unique: true
    t.index ["external_id"], name: "index_users_on_external_id", unique: true
    t.check_constraint "default_tee_type::text = ANY (ARRAY['mens'::character varying, 'womens'::character varying]::text[])", name: "users_default_tee_type_check"
  end

  add_foreign_key "bags", "users"
  add_foreign_key "bags_clubs", "bags"
  add_foreign_key "bags_clubs", "clubs"
  add_foreign_key "clubs", "club_types"
  add_foreign_key "hole_reports", "holes"
  add_foreign_key "hole_reports", "rounds"
  add_foreign_key "holes", "courses"
  add_foreign_key "holes_tees", "holes"
  add_foreign_key "holes_tees", "tees"
  add_foreign_key "rounds", "bags"
  add_foreign_key "rounds", "courses"
  add_foreign_key "rounds", "tees"
  add_foreign_key "rounds", "users"
  add_foreign_key "shot_reports", "ball_flights"
  add_foreign_key "shot_reports", "clubs"
  add_foreign_key "shot_reports", "contact_types"
  add_foreign_key "shot_reports", "hole_reports"
  add_foreign_key "shot_reports", "launch_directions"
  add_foreign_key "shot_reports", "lie_types"
  add_foreign_key "shot_reports", "mental_focuses", column: "mental_focus_id"
  add_foreign_key "shot_reports", "shot_outcomes"
  add_foreign_key "shot_reports", "shot_ratings", column: "system_shot_rating_id"
  add_foreign_key "shot_reports", "shot_ratings", column: "user_shot_rating_id"
  add_foreign_key "shot_reports", "shot_results"
  add_foreign_key "shot_reports", "swing_types"
  add_foreign_key "tees", "courses"
end
