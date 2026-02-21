if Course.find_by_external_id("012141520658891108829").blank?
  payload = {
        "clubID": "141520610397251566",
        "clubName": "Pebble Beach Golf Links",
        "address": "1700 17 Mile Drive",
        "postalCode": "93953",
        "city": "Pebble Beach",
        "state": "CA",
        "country": "USA",
        "latitude": "36.5696553",
        "longitude": "-121.9497555",
        "website": "https://www.pebblebeach.com/golf/pebble-beach-golf-links",
        "telephone": "+1 831-574-5609",
        "courseID": "012141520658891108829",
        "courseName": "Pebble Beach",
        "numHoles": "18",
        "timestampUpdated": "1704549296",
        "hasGPS": "1",
        "measure": "y",
        "parsMen": [
          4,
          5,
          4,
          4,
          3,
          5,
          3,
          4,
          4,
          4,
          4,
          3,
          4,
          5,
          4,
          4,
          3,
          5
        ],
        "indexesMen": [
          6,
          10,
          12,
          16,
          14,
          2,
          18,
          4,
          8,
          3,
          9,
          17,
          7,
          1,
          13,
          11,
          15,
          5
        ],
        "parsWomen": [
          4,
          5,
          4,
          4,
          3,
          5,
          3,
          4,
          4,
          4,
          4,
          3,
          4,
          5,
          4,
          4,
          3,
          5
        ],
        "indexesWomen": [
          10,
          6,
          12,
          14,
          16,
          4,
          18,
          2,
          8,
          7,
          9,
          13,
          11,
          1,
          15,
          5,
          17,
          3
        ],
        "numTees": 5,
        "tees": [
          {
            "teeID": "106671",
            "teeName": "Blue",
            "teeColor": "#00CCFF",
            "length1": 378,
            "length2": 509,
            "length3": 397,
            "length4": 333,
            "length5": 189,
            "length6": 498,
            "length7": 107,
            "length8": 416,
            "length9": 483,
            "length10": 444,
            "length11": 370,
            "length12": 202,
            "length13": 401,
            "length14": 559,
            "length15": 393,
            "length16": 400,
            "length17": 182,
            "length18": 541,
            "courseRatingMen": 74.9,
            "slopeMen": 144,
            "courseRatingWomen": "",
            "slopeWomen": "",
            "courseRatingMenFront9": 74.2,
            "courseRatingMenBack9": 75.6,
            "slopeMenFront9": 141,
            "slopeMenBack9": 147,
            "courseRatingWomenFront9": "",
            "courseRatingWomenBack9": "",
            "slopeWomenFront9": "",
            "slopeWomenBack9": ""
          },
          {
            "teeID": "106672",
            "teeName": "Gold",
            "teeColor": "#CCCC00",
            "length1": 349,
            "length2": 491,
            "length3": 381,
            "length4": 308,
            "length5": 145,
            "length6": 490,
            "length7": 98,
            "length8": 388,
            "length9": 463,
            "length10": 428,
            "length11": 349,
            "length12": 187,
            "length13": 390,
            "length14": 545,
            "length15": 375,
            "length16": 378,
            "length17": 176,
            "length18": 531,
            "courseRatingMen": 73.4,
            "slopeMen": 137,
            "courseRatingWomen": 78.2,
            "slopeWomen": 146,
            "courseRatingMenFront9": 72.6,
            "courseRatingMenBack9": 74.2,
            "slopeMenFront9": 131,
            "slopeMenBack9": 143,
            "courseRatingWomenFront9": 77,
            "courseRatingWomenBack9": 79.4,
            "slopeWomenFront9": 148,
            "slopeWomenBack9": 144
          },
          {
            "teeID": "106673",
            "teeName": "White",
            "teeColor": "#FFFFFF",
            "length1": 337,
            "length2": 458,
            "length3": 340,
            "length4": 295,
            "length5": 134,
            "length6": 465,
            "length7": 94,
            "length8": 364,
            "length9": 436,
            "length10": 408,
            "length11": 338,
            "length12": 176,
            "length13": 370,
            "length14": 490,
            "length15": 338,
            "length16": 368,
            "length17": 166,
            "length18": 506,
            "courseRatingMen": 71.7,
            "slopeMen": 135,
            "courseRatingWomen": 76.2,
            "slopeWomen": 139,
            "courseRatingMenFront9": 71.2,
            "courseRatingMenBack9": 72.2,
            "slopeMenFront9": 129,
            "slopeMenBack9": 141,
            "courseRatingWomenFront9": 74.6,
            "courseRatingWomenBack9": 77.8,
            "slopeWomenFront9": 139,
            "slopeWomenBack9": 139
          },
          {
            "teeID": "224370",
            "teeName": "Green",
            "teeColor": "#66FF66",
            "length1": 328,
            "length2": 428,
            "length3": 291,
            "length4": 251,
            "length5": 125,
            "length6": 457,
            "length7": 90,
            "length8": 354,
            "length9": 362,
            "length10": 344,
            "length11": 303,
            "length12": 167,
            "length13": 302,
            "length14": 452,
            "length15": 330,
            "length16": 324,
            "length17": 148,
            "length18": 491,
            "courseRatingMen": 68.7,
            "slopeMen": 126,
            "courseRatingWomen": 72.9,
            "slopeWomen": 134,
            "courseRatingMenFront9": 68.2,
            "courseRatingMenBack9": 69.2,
            "slopeMenFront9": 120,
            "slopeMenBack9": 132,
            "courseRatingWomenFront9": 72,
            "courseRatingWomenBack9": 73.8,
            "slopeWomenFront9": 134,
            "slopeWomenBack9": 134
          },
          {
            "teeID": "106674",
            "teeName": "Red",
            "teeColor": "#FF5050",
            "length1": 310,
            "length2": 358,
            "length3": 285,
            "length4": 197,
            "length5": 111,
            "length6": 420,
            "length7": 87,
            "length8": 349,
            "length9": 350,
            "length10": 338,
            "length11": 298,
            "length12": 126,
            "length13": 295,
            "length14": 446,
            "length15": 247,
            "length16": 312,
            "length17": 142,
            "length18": 454,
            "courseRatingMen": 67.3,
            "slopeMen": 124,
            "courseRatingWomen": 71.7,
            "slopeWomen": 132,
            "courseRatingMenFront9": 66.4,
            "courseRatingMenBack9": 68.2,
            "slopeMenFront9": 121,
            "slopeMenBack9": 127,
            "courseRatingWomenFront9": 70.8,
            "courseRatingWomenBack9": 72.6,
            "slopeWomenFront9": 132,
            "slopeWomenBack9": 132
          }
        ],
        "numCoordinates": 100
      }.with_indifferent_access

  ImportCourseFromJson.call(json_data: payload)
end

driver_type = ClubType.find_or_create_by(name: "Driver")
wood = ClubType.find_or_create_by(name: "Wood")
hybrid = ClubType.find_or_create_by(name: "Hybrid")
iron = ClubType.find_or_create_by(name: "Iron")
wedge = ClubType.find_or_create_by(name: "Wedge")
putter = ClubType.find_or_create_by(name: "Putter")

seed_club = lambda do |club_name, club_type, short_name|
  club = Club.find_or_initialize_by(name: club_name, club_type_id: club_type.id)
  club.short_name = short_name
  club.save!
  club
end

driver = seed_club.call("Driver", driver_type, "Dr")
mini_driver = seed_club.call("Mini Driver", driver_type, "MD")
wood2 = seed_club.call("2 Wood", wood, "2w")
wood3 = seed_club.call("3 Wood", wood, "3w")
wood4 = seed_club.call("4 Wood", wood, "4w")
wood5 = seed_club.call("5 Wood", wood, "5w")
wood6 = seed_club.call("6 Wood", wood, "6w")
wood7 = seed_club.call("7 Wood", wood, "7w")
wood8 = seed_club.call("8 Wood", wood, "8w")
wood9 = seed_club.call("9 Wood", wood, "9w")
wood10 = seed_club.call("10 Wood", wood, "10w")
wood11 = seed_club.call("11 Wood", wood, "11w")

hybrid1 = seed_club.call("1 Hybrid", hybrid, "1h")
hybrid2 = seed_club.call("2 Hybrid", hybrid, "2h")
hybrid3 = seed_club.call("3 Hybrid", hybrid, "3h")
hybrid4 = seed_club.call("4 Hybrid", hybrid, "4h")
hybrid5 = seed_club.call("5 Hybrid", hybrid, "5h")
hybrid6 = seed_club.call("6 Hybrid", hybrid, "6h")
hybrid7 = seed_club.call("7 Hybrid", hybrid, "7h")
hybrid8 = seed_club.call("8 Hybrid", hybrid, "8h")
hybrid9 = seed_club.call("9 Hybrid", hybrid, "9h")

iron1 = seed_club.call("1 Iron", iron, "1i")
iron2 = seed_club.call("2 Iron", iron, "2i")
iron3 = seed_club.call("3 Iron", iron, "3i")
iron4 = seed_club.call("4 Iron", iron, "4i")
iron5 = seed_club.call("5 Iron", iron, "5i")
iron6 = seed_club.call("6 Iron", iron, "6i")
iron7 = seed_club.call("7 Iron", iron, "7i")
iron8 = seed_club.call("8 Iron", iron, "8i")
iron9 = seed_club.call("9 Iron", iron, "9i")

pitching_wedge = seed_club.call("Pitching Wedge", wedge, "Pw")
gap_wedge = seed_club.call("Gap Wedge", wedge, "Gw")
all_wedge = seed_club.call("All Wedge", wedge, "Aw")
sand_wedge = seed_club.call("Sand Wedge", wedge, "Sw")
lob_wedge = seed_club.call("Lob Wedge", wedge, "Lw")

w48 = seed_club.call("48° Wedge", wedge, "48°")
w49 = seed_club.call("49° Wedge", wedge, "49°")
w50 = seed_club.call("50° Wedge", wedge, "50°")
w51 = seed_club.call("51° Wedge", wedge, "51°")
w52 = seed_club.call("52° Wedge", wedge, "52°")
w53 = seed_club.call("53° Wedge", wedge, "53°")
w54 = seed_club.call("54° Wedge", wedge, "54°")
w55 = seed_club.call("55° Wedge", wedge, "55°")
w56 = seed_club.call("56° Wedge", wedge, "56°")
w57 = seed_club.call("57° Wedge", wedge, "57°")
w58 = seed_club.call("58° Wedge", wedge, "58°")
w59 = seed_club.call("59° Wedge", wedge, "59°")
w60 = seed_club.call("60° Wedge", wedge, "60°")
w61 = seed_club.call("61° Wedge", wedge, "61°")
w62 = seed_club.call("62° Wedge", wedge, "62°")
w63 = seed_club.call("63° Wedge", wedge, "63°")
w64 = seed_club.call("64° Wedge", wedge, "64°")

putter = seed_club.call("Putter", putter, "P")

full = SwingType.find_or_create_by(name: "Full", display_order: 10)
partial = SwingType.find_or_create_by(name: "Partial", display_order: 20)
pitch = SwingType.find_or_create_by(name: "Pitch", display_order: 30)
chip = SwingType.find_or_create_by(name: "Chip", display_order: 40)
recovery = SwingType.find_or_create_by(name: "Recovery", display_order: 50)
putt = SwingType.find_or_create_by(name: "Putt", display_order: 60)
other_swing = SwingType.find_or_create_by(name: "Other", display_order: 70)

tee = LieType.find_or_create_by(name: "Tee", display_order: 1)
fairway = LieType.find_or_create_by(name: "Fairway", display_order: 2)
green = LieType.find_or_create_by(name: "Green", display_order: 3)
rough = LieType.find_or_create_by(name: "Rough", display_order: 4)
bunker = LieType.find_or_create_by(name: "Bunker", display_order: 5)
waste = LieType.find_or_create_by(name: "Waste Area", display_order: 6)
other_lie = LieType.find_or_create_by(name: "Other", display_order: 7)

center = ContactType.find_or_create_by(name: "Center", display_order: 1)
heel = ContactType.find_or_create_by(name: "Heel", display_order: 2)
toe = ContactType.find_or_create_by(name: "Toe", display_order: 3)
fat = ContactType.find_or_create_by(name: "Fat", display_order: 4)
thin = ContactType.find_or_create_by(name: "Thin", display_order: 5)
top = ContactType.find_or_create_by(name: "Topped", display_order: 6)
skyed = ContactType.find_or_create_by(name: "Skyed", display_order: 7)
other_contact = ContactType.find_or_create_by(name: "Other", display_order: 8)

pull = LaunchDirection.find_or_create_by(name: "Pull", display_order: 1)
straight = LaunchDirection.find_or_create_by(name: "Straight", display_order: 2)
push = LaunchDirection.find_or_create_by(name: "Push", display_order: 3)

hook = BallFlight.find_or_create_by(name: "Hook", display_order: 1)
draw = BallFlight.find_or_create_by(name: "Draw", display_order: 2)
straight = BallFlight.find_or_create_by(name: "Straight", display_order: 3)
fade = BallFlight.find_or_create_by(name: "Fade", display_order: 4)
slice = BallFlight.find_or_create_by(name: "Slice", display_order: 5)
other_flight = BallFlight.find_or_create_by(name: "Other", display_order: 6)

intended = ShotOutcome.find_or_create_by(name: "As Intended", display_order: 1)
slight_miss_left = ShotOutcome.find_or_create_by(name: "Miss Left", display_order: 2)
big_miss_left = ShotOutcome.find_or_create_by(name: "Big Miss Left", display_order: 3)
slight_miss_right = ShotOutcome.find_or_create_by(name: "Miss Right", display_order: 4)
big_miss_right = ShotOutcome.find_or_create_by(name: "Big Miss Right", display_order: 5)
slight_miss_long = ShotOutcome.find_or_create_by(name: "Miss Long", display_order: 6)
big_miss_long = ShotOutcome.find_or_create_by(name: "Big Miss Long", display_order: 7)
slight_miss_short = ShotOutcome.find_or_create_by(name: "Miss Short", display_order: 8)
big_miss_short = ShotOutcome.find_or_create_by(name: "Big Miss Short", display_order: 9)

great = ShotResult.find_or_create_by(name: "Great", display_order: 1)
good = ShotResult.find_or_create_by(name: "Good", display_order: 2)
okay = ShotResult.find_or_create_by(name: "Okay", display_order: 3)
poor = ShotResult.find_or_create_by(name: "Poor", display_order: 4)
bad = ShotResult.find_or_create_by(name: "Bad", display_order: 5)

focused = MentalFocus.find_or_create_by(name: "Focused", display_order: 1)
distracted = MentalFocus.find_or_create_by(name: "Distracted", display_order: 2)
