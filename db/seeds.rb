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

driver = Club.find_or_create_by(name: "Driver", club_type_id: driver_type.id)
mini_driver = Club.find_or_create_by(name: "Mini Driver", club_type_id: driver_type.id)
wood2 = Club.find_or_create_by(name: "2 Wood", club_type_id: wood.id)
wood3 = Club.find_or_create_by(name: "3 Wood", club_type_id: wood.id)
wood4 = Club.find_or_create_by(name: "4 Wood", club_type_id: wood.id)
wood5 = Club.find_or_create_by(name: "5 Wood", club_type_id: wood.id)
wood6 = Club.find_or_create_by(name: "6 Wood", club_type_id: wood.id)
wood7 = Club.find_or_create_by(name: "7 Wood", club_type_id: wood.id)
wood8 = Club.find_or_create_by(name: "8 Wood", club_type_id: wood.id)
wood9 = Club.find_or_create_by(name: "9 Wood", club_type_id: wood.id)
wood10 = Club.find_or_create_by(name: "10 Wood", club_type_id: wood.id)
wood11 = Club.find_or_create_by(name: "11 Wood", club_type_id: wood.id)

hybrid1 = Club.find_or_create_by(name: "1 Hybrid", club_type_id: hybrid.id)
hybrid2 = Club.find_or_create_by(name: "2 Hybrid", club_type_id: hybrid.id)
hybrid3 = Club.find_or_create_by(name: "3 Hybrid", club_type_id: hybrid.id)
hybrid4 = Club.find_or_create_by(name: "4 Hybrid", club_type_id: hybrid.id)
hybrid5 = Club.find_or_create_by(name: "5 Hybrid", club_type_id: hybrid.id)
hybrid6 = Club.find_or_create_by(name: "6 Hybrid", club_type_id: hybrid.id)
hybrid7 = Club.find_or_create_by(name: "7 Hybrid", club_type_id: hybrid.id)
hybrid8 = Club.find_or_create_by(name: "8 Hybrid", club_type_id: hybrid.id)
hybrid9 = Club.find_or_create_by(name: "9 Hybrid", club_type_id: hybrid.id)

iron1 = Club.find_or_create_by(name: "1 Iron", club_type_id: iron.id)
iron2 = Club.find_or_create_by(name: "2 Iron", club_type_id: iron.id)
iron3 = Club.find_or_create_by(name: "3 Iron", club_type_id: iron.id)
iron4 = Club.find_or_create_by(name: "4 Iron", club_type_id: iron.id)
iron5 = Club.find_or_create_by(name: "5 Iron", club_type_id: iron.id)
iron6 = Club.find_or_create_by(name: "6 Iron", club_type_id: iron.id)
iron7 = Club.find_or_create_by(name: "7 Iron", club_type_id: iron.id)
iron8 = Club.find_or_create_by(name: "8 Iron", club_type_id: iron.id)
iron9 = Club.find_or_create_by(name: "9 Iron", club_type_id: iron.id)

pitching_wedge = Club.find_or_create_by(name: "Pitching Wedge", club_type_id: wedge.id)
gap_wedge = Club.find_or_create_by(name: "Gap Wedge", club_type_id: wedge.id)
all_wedge = Club.find_or_create_by(name: "All Wedge", club_type_id: wedge.id)
sand_wedge = Club.find_or_create_by(name: "Sand Wedge", club_type_id: wedge.id)
lob_wedge = Club.find_or_create_by(name: "Lob Wedge", club_type_id: wedge.id)

w48 = Club.find_or_create_by(name: "48° Wedge", club_type_id: wedge.id)
w49 = Club.find_or_create_by(name: "49° Wedge", club_type_id: wedge.id)
w50 = Club.find_or_create_by(name: "50° Wedge", club_type_id: wedge.id)
w51 = Club.find_or_create_by(name: "51° Wedge", club_type_id: wedge.id)
w52 = Club.find_or_create_by(name: "52° Wedge", club_type_id: wedge.id)
w53 = Club.find_or_create_by(name: "53° Wedge", club_type_id: wedge.id)
w54 = Club.find_or_create_by(name: "54° Wedge", club_type_id: wedge.id)
w55 = Club.find_or_create_by(name: "55° Wedge", club_type_id: wedge.id)
w56 = Club.find_or_create_by(name: "56° Wedge", club_type_id: wedge.id)
w57 = Club.find_or_create_by(name: "57° Wedge", club_type_id: wedge.id)
w58 = Club.find_or_create_by(name: "58° Wedge", club_type_id: wedge.id)
w59 = Club.find_or_create_by(name: "59° Wedge", club_type_id: wedge.id)
w60 = Club.find_or_create_by(name: "60° Wedge", club_type_id: wedge.id)
w61 = Club.find_or_create_by(name: "61° Wedge", club_type_id: wedge.id)
w62 = Club.find_or_create_by(name: "62° Wedge", club_type_id: wedge.id)
w63 = Club.find_or_create_by(name: "63° Wedge", club_type_id: wedge.id)
w64 = Club.find_or_create_by(name: "64° Wedge", club_type_id: wedge.id)

putter = Club.find_or_create_by(name: "Putter", club_type_id: putter.id)

full = SwingType.find_or_create_by(name: "Full")
partial = SwingType.find_or_create_by(name: "Partial")
pitch = SwingType.find_or_create_by(name: "Pitch")
chip = SwingType.find_or_create_by(name: "Chip")
putt = SwingType.find_or_create_by(name: "Putt")
recovery = SwingType.find_or_create_by(name: "Recovery")
other_swing = SwingType.find_or_create_by(name: "Other")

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