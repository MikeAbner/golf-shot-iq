class CourseTeesController < InertiaController
  before_action :require_authentication

  def show
    course_external_id = params[:course_external_id]
    if course_external_id.blank?
      respond_to do |format|
        format.json { render json: { status: "fail", data: { courseExternalId: [ "is required" ] } }, status: :unprocessable_content }
        format.html { redirect_to new_round_path }
      end
      return
    end

    course = Course.includes(:tees).find_by(external_id: course_external_id)
    if !course
      respond_to do |format|
        format.json { render json: { status: "fail", data: { courseExternalId: [ "is invalid" ] } }, status: :unprocessable_content }
        format.html { redirect_to new_round_path }
      end
      return
    end

    payload = {
      course: {
        externalId: course.external_id,
        name: course.name.presence || course.external_id,
        measurementType: course.measurement_type
      },
      tees: course.tees.order(:display_order, :name).map do |tee|
        {
          externalId: tee.external_id,
          name: tee.name,
          yardage: tee.holes_tees.sum(:length),
          mensCourseRating: tee.mens_course_rating,
          mensSlopeRating: tee.mens_slope_rating,
          womensCourseRating: tee.womens_course_rating,
          womensSlopeRating: tee.womens_slope_rating
        }
      end
    }

    respond_to do |format|
      format.json { render json: { status: "success", data: payload } }
      format.html { redirect_to new_round_path }
    end
  end
end
