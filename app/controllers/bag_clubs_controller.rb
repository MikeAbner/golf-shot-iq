class BagClubsController < InertiaController
  before_action :require_authentication

  def show
    round = current_user.rounds.find_by(external_id: params[:external_id])
    if !round
      render json: { status: "fail", data: { roundExternalId: [ "is invalid" ] } }, status: :unprocessable_content
      return
    end

    default_bag = current_user.bags.includes(clubs: :club_type).order(:created_at).first

    club_type_order_sql = "CASE club_types.name WHEN 'Driver' THEN 1 WHEN 'Wood' THEN 2 WHEN 'Hybrid' THEN 3 WHEN 'Iron' THEN 4 WHEN 'Wedge' THEN 5 WHEN 'Putter' THEN 6 ELSE 7 END"
    club_label_sql = "COALESCE(clubs.short_name, clubs.name)"
    wedge_alpha_first_sql = "CASE WHEN club_types.name = 'Wedge' AND #{club_label_sql} ~ '^[0-9]' THEN 1 ELSE 0 END"
    club_number_order_sql = "COALESCE(NULLIF(regexp_replace(#{club_label_sql}, '[^0-9]', '', 'g'), ''), '999')::int"

    payload = {
      clubs: default_bag ? default_bag.clubs.joins(:club_type).order(Arel.sql(club_type_order_sql), Arel.sql(wedge_alpha_first_sql), Arel.sql(club_number_order_sql), :short_name, :name).map do |club|
        {
          id: club.id,
          shortName: club.short_name,
          name: club.name,
          clubTypeName: club.club_type.name
        }
      end
      : []
    }

    render json: { status: "success", data: payload }
  end
end
