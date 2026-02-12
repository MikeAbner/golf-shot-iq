class ImportCourseFromJson
  include Interactor

  def call
    json_payload = parse_payload(context.json_data)

    context.fail!(error: "json_data is required") if json_payload.blank?

    course_external_id = json_payload["courseID"].to_s.strip
    context.fail!(error: "courseID is required") if course_external_id.blank?

    measurement_type = normalize_measurement_type(json_payload["measure"])
    context.fail!(error: "measure must be y or m") if measurement_type.blank?

    hole_count = json_payload["numHoles"].to_i
    context.fail!(error: "numHoles must be a positive integer") if hole_count <= 0

    ActiveRecord::Base.transaction do
      course = Course.find_or_initialize_by(external_id: course_external_id)
      course.name = json_payload["courseName"].to_s.strip.presence
      course.address = json_payload["address"].to_s.strip.presence
      course.city = json_payload["city"].to_s.strip.presence
      course.state = json_payload["state"].to_s.strip.presence
      course.country = json_payload["country"].to_s.strip.presence
      course.postal_code = json_payload["postalCode"].to_s.strip.presence
      course.latitude = json_payload["latitude"].to_s.strip.presence
      course.longitude = json_payload["longitude"].to_s.strip.presence
      course.website = json_payload["website"].to_s.strip.presence
      course.telephone = json_payload["telephone"].to_s.strip.presence
      course.hole_count = hole_count
      course.measurement_type = measurement_type
      course.save!

      holes_by_number = upsert_holes(course, json_payload)
      tees = upsert_tees(course, json_payload)
      upsert_hole_lengths(holes_by_number, tees, hole_count)

      context.course = course
    end
  rescue ActiveRecord::RecordInvalid => error
    context.fail!(error: error.record.errors.full_messages.join(", "))
  rescue JSON::ParserError
    context.fail!(error: "json_data is not valid JSON")
  end

  private

  def parse_payload(data)
    if data.is_a?(String)
      return JSON.parse(data)
    end

    if data.respond_to?(:to_h)
      return data.to_h
    end

    {}
  end

  def upsert_holes(course, payload)
    mens_pars = payload["parsMen"] || []
    mens_indexes = payload["indexesMen"] || []
    womens_pars = payload["parsWomen"] || []
    womens_indexes = payload["indexesWomen"] || []

    holes_by_number = {}
    1.upto(course.hole_count) do |hole_number|
      hole = course.holes.find_or_initialize_by(name: hole_number.to_s)
      index = hole_number - 1

      hole.mens_par = mens_pars[index]
      hole.mens_index = mens_indexes[index]
      hole.womens_par = womens_pars[index]
      hole.womens_index = womens_indexes[index]
      hole.save!

      holes_by_number[hole_number] = hole
    end

    holes_by_number
  end

  def upsert_tees(course, payload)
    tees_payload = payload["tees"] || []
    display_order = 0

    tees_payload.map do |tee_payload|
      tee_external_id = tee_payload["teeID"].to_s.strip
      next if tee_external_id.blank?

      display_order += 1
      tee = course.tees.find_or_initialize_by(external_id: tee_external_id)
      tee.assign_attributes(
        name: tee_payload["teeName"].to_s,
        display_order: display_order,
        color: tee_payload["teeColor"].to_s.strip.presence,
        mens_course_rating: tee_payload["courseRatingMen"],
        mens_slope_rating: tee_payload["slopeMen"],
        womens_course_rating: tee_payload["courseRatingWomen"],
        womens_slope_rating: tee_payload["slopeWomen"],
        mens_front_9_course_rating: tee_payload["courseRatingMenFront9"],
        mens_back_9_course_rating: tee_payload["courseRatingMenBack9"],
        mens_front_9_slope_rating: tee_payload["slopeMenFront9"],
        mens_back_9_slope_rating: tee_payload["slopeMenBack9"],
        womens_front_9_course_rating: tee_payload["courseRatingWomenFront9"],
        womens_back_9_course_rating: tee_payload["courseRatingWomenBack9"],
        womens_front_9_slope_rating: tee_payload["slopeWomenFront9"],
        womens_back_9_slope_rating: tee_payload["slopeWomenBack9"]
      )
      tee.save!

      [tee, tee_payload]
    end.compact
  end

  def upsert_hole_lengths(holes_by_number, tees, hole_count)
    tees.each do |tee, tee_payload|
      1.upto(hole_count) do |hole_number|
        length_key = "length#{hole_number}"
        length_value = tee_payload[length_key]
        hole = holes_by_number[hole_number]

        if hole.blank? || length_value.to_i <= 0
          next
        end

        holes_tee = HolesTee.find_or_initialize_by(hole: hole, tee: tee)
        holes_tee.length = length_value
        holes_tee.save!
      end
    end
  end

  def normalize_measurement_type(value)
    normalized = value.to_s.strip.downcase

    if normalized == "y" || normalized == "yards"
      return "yards"
    end

    if normalized == "m" || normalized == "meters"
      return "meters"
    end

    nil
  end
end
