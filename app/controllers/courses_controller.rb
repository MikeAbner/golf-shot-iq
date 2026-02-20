class CoursesController < InertiaController
  before_action :require_authentication

  def index
    query = params[:query].to_s.strip
    courses = []

    if query.present?
      courses = search_courses(query)
    end

    payload = {
      searchQuery: query,
      courses: courses.map do |course|
        {
          externalId: course.external_id,
          name: course.name.presence || course.external_id,
          city: course.city,
          state: course.state
        }
      end
    }

    respond_to do |format|
      format.json { render json: { status: "success", data: payload } }
      format.html { redirect_to new_round_path }
    end
  end

  private

  def search_courses(query)
    if query.present?
      Course.where("name ILIKE ?", "%#{Course.sanitize_sql_like(query)}%")
        .order(:name)
        .limit(25)
    else
      []
    end
  end
end
