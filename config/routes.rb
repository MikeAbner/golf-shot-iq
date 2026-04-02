Rails.application.routes.draw do

  # Redirect to localhost from 127.0.0.1 to use same IP address with Vite server
  constraints(host: "127.0.0.1") do
    get "(*path)", to: redirect { |params, req| "#{req.protocol}localhost:#{req.port}/#{params[:path]}" }
  end
  root "landing_pages#index"
  get "sign-up", to: "registrations#new"
  post "sign-up", to: "registrations#create"

  get "sign-in", to: "sessions#new"
  post "sign-in", to: "sessions#create"
  delete "sign-out", to: "sessions#destroy"

  get "app", to: "app#show"
  get "rounds/new", to: "rounds#new", as: :new_round
  get "rounds/new/date-select", to: "rounds#new", as: :new_round_date_select
  get "rounds/new/course-search", to: "rounds#new", as: :new_round_course_search
  get "rounds/new/course-select", to: "courses#index", as: :new_round_course_select
  get "rounds/new/tee-select", to: "course_tees#show", as: :round_tee_select
  get "rounds/:external_id/hole-tee", to: "holes_tees#show", as: :round_hole_tee
  get "rounds/:external_id/bag-clubs", to: "bag_clubs#show", as: :round_bag_clubs
  post "rounds/:external_id/shots", to: "round_shots#create", as: :round_shots
  patch "rounds/:external_id/shots/:id", to: "round_shots#update", as: :round_shot
  delete "rounds/:external_id/shots/:id", to: "round_shots#destroy"
  patch "rounds/:external_id/shot-order", to: "round_shots#reorder", as: :round_shot_order
  patch "rounds/:external_id/scorecard", to: "round_scorecards#update", as: :round_scorecard
  get "lie-types", to: "lie_types#index", as: :lie_types
  get "swing-types", to: "swing_types#index", as: :swing_types
  get "contact-types", to: "contact_types#index", as: :contact_types
  get "launch-directions", to: "launch_directions#index", as: :launch_directions
  get "ball-flights", to: "ball_flights#index", as: :ball_flights
  get "shot-outcomes", to: "shot_outcomes#index", as: :shot_outcomes
  get "shot-results", to: "shot_results#index", as: :shot_results
  get "mental-focuses", to: "mental_focuses#index", as: :mental_focuses
  resources :rounds, only: [:create, :show], param: :external_id
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # Defines the root path route ("/")
  # root "posts#index"
end
