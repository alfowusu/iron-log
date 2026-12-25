// Personal Trainer — Movement Pattern Exercise Library, Warm-Ups & Cool-Downs
(function (root) {
  var PT = root.PT = root.PT || {};

  var PATTERNS = {
    squat:           { id: "squat",           label: "Squat",            short: "Squat",      lower: true },
    hinge:           { id: "hinge",           label: "Hip Hinge",        short: "Hinge",      lower: true },
    horizontal_push: { id: "horizontal_push", label: "Horizontal Push",  short: "Push",       lower: false },
    vertical_push:   { id: "vertical_push",   label: "Overhead Push",    short: "Press",      lower: false },
    horizontal_pull: { id: "horizontal_pull", label: "Horizontal Pull",  short: "Row",        lower: false },
    vertical_pull:   { id: "vertical_pull",   label: "Vertical Pull",    short: "Pull",       lower: false },
    lunge:           { id: "lunge",           label: "Single-Leg",       short: "Single-Leg", lower: true },
    core:            { id: "core",            label: "Core & Stability", short: "Core",       lower: false },
    conditioning:    { id: "conditioning",    label: "Conditioning",     short: "Cardio",     lower: true }
  };


  var MUSCLE_GROUPS = {
    chest:       { id: "chest",       label: "Chest",       region: "upper_push", side: "front" },
    front_delts: { id: "front_delts", label: "Front Delts", region: "upper_push", side: "front" },
    side_delts:  { id: "side_delts",  label: "Side Delts",  region: "upper_push", side: "both"  },
    rear_delts:  { id: "rear_delts",  label: "Rear Delts",  region: "upper_pull", side: "back"  },
    traps:       { id: "traps",       label: "Traps",       region: "upper_pull", side: "both"  },
    upper_back:  { id: "upper_back",  label: "Upper Back",  region: "upper_pull", side: "back"  },
    lats:        { id: "lats",        label: "Lats",        region: "upper_pull", side: "back"  },
    lower_back:  { id: "lower_back",  label: "Lower Back",  region: "core",       side: "back"  },
    biceps:      { id: "biceps",      label: "Biceps",      region: "upper_pull", side: "front" },
    triceps:     { id: "triceps",     label: "Triceps",     region: "upper_push", side: "back"  },
    forearms:    { id: "forearms",    label: "Forearms",    region: "upper_pull", side: "both"  },
    abs:         { id: "abs",         label: "Abs",         region: "core",       side: "front" },
    obliques:    { id: "obliques",    label: "Obliques",    region: "core",       side: "front" },
    quads:       { id: "quads",       label: "Quads",       region: "lower",      side: "front" },
    hamstrings:  { id: "hamstrings",  label: "Hamstrings",  region: "lower",      side: "back"  },
    glutes:      { id: "glutes",      label: "Glutes",      region: "lower",      side: "back"  },
    calves:      { id: "calves",      label: "Calves",      region: "lower",      side: "both"  }
  };

  var JOINTS = [
    { id: "shoulder",   label: "Shoulder" },
    { id: "knee",       label: "Knee" },
    { id: "lower_back", label: "Lower Back" },
    { id: "wrist",      label: "Wrist" },
    { id: "elbow",      label: "Elbow" },
    { id: "hip",        label: "Hip" },
    { id: "ankle",      label: "Ankle" }
  ];

  // Every exercise belongs to a movement pattern, location (gym | home),
  // has 2 crisp form cues, SVG diagram key, repRange, restSec, and jointLoad.
  var EXERCISES = {
    // ── SQUAT (GYM) ──
    gym_goblet_squat: {
      id: "gym_goblet_squat", name: "Goblet Squat", pattern: "squat", loc: "gym", equipment: "Dumbbell",
      cues: ["Hold weight tight to chest and brace your ribs down.", "Sit between your heels; keep knees tracking over mid-foot."],
      diagram: "squat", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 35, step: 5,
      jointLoad: ["knee", "hip", "ankle"], compound: true,
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["abs","upper_back","calves"]
    },
    gym_leg_press: {
      id: "gym_leg_press", name: "Leg Press", pattern: "squat", loc: "gym", equipment: "Machine",
      cues: ["Feet shoulder-width on mid-plate; lower under control.", "Keep your lower back pressed flat against the pad—no rounding."],
      diagram: "squat", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 135, step: 10,
      jointLoad: ["knee", "hip"], compound: true,
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","calves"]
    },
    gym_back_squat: {
      id: "gym_back_squat", name: "Barbell Back Squat", pattern: "squat", loc: "gym", equipment: "Barbell",
      cues: ["Big breath into belly before descending; keep chest tall.", "Drive evenly through full foot to stand tall."],
      diagram: "squat", repRange: [6, 10], restSec: 120, isBodyweight: false, startWeight: 95, step: 5,
      jointLoad: ["knee", "lower_back", "hip", "shoulder"], compound: true,
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","lower_back","abs"]
    },
    gym_box_squat: {
      id: "gym_box_squat", name: "Box Goblet Squat", pattern: "squat", loc: "gym", equipment: "Dumbbell + Bench",
      cues: ["Control down to lightly tap the bench—do not plop.", "Keep shins more vertical to stay friendly on the knees."],
      diagram: "squat", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 30, step: 5,
      jointLoad: ["hip"], compound: true,
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","abs"]
    },

    // ── SQUAT (HOME LADDER) ──
    home_bw_squat: {
      id: "home_bw_squat", name: "Bodyweight Squat", pattern: "squat", loc: "home", equipment: "No equipment",
      cues: ["Reach hips back and down; keep heels planted flat.", "Control 2 seconds down, drive up with full hip extension."],
      diagram: "squat", repRange: [12, 20], restSec: 60, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["knee", "hip", "ankle"], compound: true, ladderNext: "home_tempo_squat",
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","calves","abs"]
    },
    home_tempo_squat: {
      id: "home_tempo_squat", name: "3-Sec Tempo Squat", pattern: "squat", loc: "home", equipment: "No equipment",
      cues: ["Count 3 full seconds on the way down and pause 1 second.", "Stand up crisply without letting knees cave inward."],
      diagram: "squat", repRange: [10, 15], restSec: 60, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["knee", "hip"], compound: true, ladderPrev: "home_bw_squat", ladderNext: "home_bulgarian_squat",
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","abs","calves"]
    },
    home_bulgarian_squat: {
      id: "home_bulgarian_squat", name: "Rear-Foot Elevated Split Squat", pattern: "squat", loc: "home", equipment: "Chair / Couch",
      cues: ["Keep 80% of weight in your front mid-foot.", "Lower back knee toward the floor with a slight forward torso lean."],
      diagram: "lunge", repRange: [8, 12], restSec: 75, isBodyweight: true, startWeight: 0, step: 0, perSide: true,
      jointLoad: ["knee", "hip", "ankle"], compound: true, ladderPrev: "home_tempo_squat",
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","calves","obliques"]
    },
    home_wall_sit: {
      id: "home_wall_sit", name: "Isometric Wall Sit", pattern: "squat", loc: "home", equipment: "Wall",
      cues: ["Press lower back flat into the wall; thighs parallel or higher if knees prefer.", "Keep steady breaths and push heels gently into the floor."],
      diagram: "squat", repRange: [30, 45], restSec: 60, isBodyweight: true, timed: true, startWeight: 0, step: 0,
      jointLoad: ["hip"], compound: false,
      primaryMuscles: ["quads"], secondaryMuscles: ["glutes","calves"]
    },

    // ── HINGE (GYM) ──
    gym_db_rdl: {
      id: "gym_db_rdl", name: "Dumbbell Romanian Deadlift", pattern: "hinge", loc: "gym", equipment: "Dumbbells",
      cues: ["Soft knees; push hips straight back as dumbbells trace your thighs.", "Stop when hamstrings stretch, then drive hips forward to lock out."],
      diagram: "hinge", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 35, step: 5,
      jointLoad: ["lower_back", "hip", "wrist"], compound: true,
      primaryMuscles: ["hamstrings","glutes"], secondaryMuscles: ["lower_back","forearms","traps"]
    },
    gym_hip_thrust: {
      id: "gym_hip_thrust", name: "Barbell or DB Hip Thrust", pattern: "hinge", loc: "gym", equipment: "Bench + Weight",
      cues: ["Upper back on bench, chin tucked, ribs down.", "Drive through heels and squeeze glutes hard for 1 second at top."],
      diagram: "hinge", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 65, step: 10,
      jointLoad: ["hip"], compound: true,
      primaryMuscles: ["glutes"], secondaryMuscles: ["hamstrings","quads","abs"]
    },
    gym_leg_curl: {
      id: "gym_leg_curl", name: "Seated or Lying Leg Curl", pattern: "hinge", loc: "gym", equipment: "Machine",
      cues: ["Lock hips into the pad so your lower back does not arch.", "Curl smoothly and take 2 full seconds on the return."],
      diagram: "hinge", repRange: [10, 15], restSec: 60, isBodyweight: false, startWeight: 55, step: 5,
      jointLoad: ["knee"], compound: false,
      primaryMuscles: ["hamstrings"], secondaryMuscles: ["calves","glutes"]
    },
    gym_kb_swing: {
      id: "gym_kb_swing", name: "Cable Pull-Through", pattern: "hinge", loc: "gym", equipment: "Cable",
      cues: ["Hinge hips far back while arms stay long between legs.", "Snap hips forward cleanly without leaning back."],
      diagram: "hinge", repRange: [10, 15], restSec: 75, isBodyweight: false, startWeight: 40, step: 5,
      jointLoad: ["hip"], compound: true,
      primaryMuscles: ["glutes","hamstrings"], secondaryMuscles: ["lower_back","abs","forearms"]
    },

    // ── HINGE (HOME LADDER) ──
    home_glute_bridge: {
      id: "home_glute_bridge", name: "Glute Bridge", pattern: "hinge", loc: "home", equipment: "No equipment",
      cues: ["Drive through heels and tilt pelvis slightly under at the top.", "Pause 2 seconds at top—feel glutes and hamstrings, not lower back."],
      diagram: "hinge", repRange: [12, 20], restSec: 60, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["hip"], compound: true, ladderNext: "home_single_leg_bridge",
      primaryMuscles: ["glutes"], secondaryMuscles: ["hamstrings","abs"]
    },
    home_single_leg_bridge: {
      id: "home_single_leg_bridge", name: "Single-Leg Glute Bridge", pattern: "hinge", loc: "home", equipment: "No equipment",
      cues: ["Keep hips level from side to side as you drive up.", "Control down slowly for 2 seconds before tapping the floor."],
      diagram: "hinge", repRange: [10, 15], restSec: 60, isBodyweight: true, perSide: true, startWeight: 0, step: 0,
      jointLoad: ["hip"], compound: true, ladderPrev: "home_glute_bridge", ladderNext: "home_hamstring_walkout",
      primaryMuscles: ["glutes","hamstrings"], secondaryMuscles: ["abs","obliques"]
    },
    home_hamstring_walkout: {
      id: "home_hamstring_walkout", name: "Bridge Hamstring Walkout", pattern: "hinge", loc: "home", equipment: "No equipment",
      cues: ["Hold hips high in a bridge and take tiny heel steps out and back.", "Keep ribs down and glutes braced through the full walkout."],
      diagram: "hinge", repRange: [8, 12], restSec: 60, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["hip", "knee"], compound: true, ladderPrev: "home_single_leg_bridge",
      primaryMuscles: ["hamstrings","glutes"], secondaryMuscles: ["calves","abs"]
    },

    // ── HORIZONTAL PUSH (GYM) ──
    gym_db_bench: {
      id: "gym_db_bench", name: "Dumbbell Bench Press", pattern: "horizontal_push", loc: "gym", equipment: "Dumbbells + Bench",
      cues: ["Pinch shoulder blades lightly back; elbows at ~45° from torso.", "Lower until dumbbells reach chest level, then press smoothly up."],
      diagram: "press", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 35, step: 5,
      jointLoad: ["shoulder", "elbow", "wrist"], compound: true,
      primaryMuscles: ["chest"], secondaryMuscles: ["front_delts","triceps"]
    },
    gym_incline_db_press: {
      id: "gym_incline_db_press", name: "Incline Dumbbell Press", pattern: "horizontal_push", loc: "gym", equipment: "Dumbbells + Incline",
      cues: ["Set bench to 30°—keep forearms vertical under the dumbbells.", "Full stretch at bottom, press cleanly without banging bells."],
      diagram: "press", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 30, step: 5,
      jointLoad: ["shoulder", "elbow", "wrist"], compound: true,
      primaryMuscles: ["chest","front_delts"], secondaryMuscles: ["triceps"]
    },
    gym_machine_chest_press: {
      id: "gym_machine_chest_press", name: "Machine Chest Press", pattern: "horizontal_push", loc: "gym", equipment: "Machine",
      cues: ["Adjust seat so handles align with mid-chest.", "Keep shoulders down away from ears as you press forward."],
      diagram: "press", repRange: [8, 12], restSec: 75, isBodyweight: false, startWeight: 70, step: 5,
      jointLoad: ["elbow"], compound: true,
      primaryMuscles: ["chest"], secondaryMuscles: ["front_delts","triceps"]
    },
    gym_cable_flye: {
      id: "gym_cable_flye", name: "Cable Chest Flye", pattern: "horizontal_push", loc: "gym", equipment: "Cable",
      cues: ["Soft elbow bend stays fixed—hug a big tree across your chest.", "Control the stretch back; stop when hands align with shoulders."],
      diagram: "press", repRange: [10, 15], restSec: 60, isBodyweight: false, startWeight: 20, step: 2.5,
      jointLoad: ["shoulder"], compound: false,
      primaryMuscles: ["chest"], secondaryMuscles: ["front_delts","biceps"]
    },

    // ── HORIZONTAL PUSH (HOME LADDER) ──
    home_incline_pushup: {
      id: "home_incline_pushup", name: "Incline Push-Up", pattern: "horizontal_push", loc: "home", equipment: "Counter / Bench",
      cues: ["Straight line from head to heels; squeeze glutes and core.", "Lower chest to the edge with elbows tucked ~45°."],
      diagram: "pushup", repRange: [10, 15], restSec: 60, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["wrist", "shoulder", "elbow"], compound: true, ladderNext: "home_pushup",
      primaryMuscles: ["chest"], secondaryMuscles: ["front_delts","triceps","abs"]
    },
    home_pushup: {
      id: "home_pushup", name: "Push-Up", pattern: "horizontal_push", loc: "home", equipment: "No equipment",
      cues: ["Hands just outside shoulder width; body moves as one plank.", "Lower chest smoothly to hover above floor, press to full lockout."],
      diagram: "pushup", repRange: [8, 15], restSec: 75, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["wrist", "shoulder", "elbow"], compound: true, ladderPrev: "home_incline_pushup", ladderNext: "home_decline_pushup",
      primaryMuscles: ["chest"], secondaryMuscles: ["front_delts","triceps","abs"]
    },
    home_decline_pushup: {
      id: "home_decline_pushup", name: "Decline Push-Up", pattern: "horizontal_push", loc: "home", equipment: "Chair / Step",
      cues: ["Elevate feet securely; keep core braced so hips do not sag.", "Control 2 seconds down and drive hands through the floor."],
      diagram: "pushup", repRange: [8, 12], restSec: 75, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["wrist", "shoulder", "elbow"], compound: true, ladderPrev: "home_pushup",
      primaryMuscles: ["chest","front_delts"], secondaryMuscles: ["triceps","abs"]
    },
    home_floor_squeeze: {
      id: "home_floor_squeeze", name: "Isometric Palm Chest Squeeze", pattern: "horizontal_push", loc: "home", equipment: "No equipment",
      cues: ["Press palms firmly together at chest height while keeping shoulders relaxed.", "Hold steady tension for 20–30 sec—joint-friendly when wrists or shoulders ache."],
      diagram: "press", repRange: [20, 30], restSec: 45, isBodyweight: true, timed: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false,
      primaryMuscles: ["chest"], secondaryMuscles: ["front_delts","triceps"]
    },

    // ── VERTICAL PUSH (GYM) ──
    gym_db_ohp: {
      id: "gym_db_ohp", name: "Seated DB Overhead Press", pattern: "vertical_push", loc: "gym", equipment: "Dumbbells + Bench",
      cues: ["Keep elbows slightly in front of shoulders (scapular plane).", "Brace ribs down—do not arch your lower back as you press up."],
      diagram: "press", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 25, step: 5,
      jointLoad: ["shoulder", "elbow", "lower_back"], compound: true,
      primaryMuscles: ["front_delts","side_delts"], secondaryMuscles: ["triceps","traps","abs"]
    },
    gym_landmine_press: {
      id: "gym_landmine_press", name: "Half-Kneeling Landmine or Neutral DB Press", pattern: "vertical_push", loc: "gym", equipment: "Dumbbells / Bar",
      cues: ["Press on a gentle forward arc with palms facing in (neutral grip).", "Shoulder-friendly overhead press; reach smoothly at the top."],
      diagram: "press", repRange: [8, 12], restSec: 75, isBodyweight: false, startWeight: 25, step: 5,
      jointLoad: ["elbow"], compound: true,
      primaryMuscles: ["front_delts","chest"], secondaryMuscles: ["triceps","abs","obliques"]
    },
    gym_lateral_raise: {
      id: "gym_lateral_raise", name: "Dumbbell Lateral Raise", pattern: "vertical_push", loc: "gym", equipment: "Dumbbells",
      cues: ["Lead with elbows slightly forward of torso, stop at shoulder height.", "Lower slowly for 2 seconds without shrugging your traps."],
      diagram: "press", repRange: [12, 16], restSec: 60, isBodyweight: false, startWeight: 12.5, step: 2.5,
      jointLoad: ["shoulder"], compound: false,
      primaryMuscles: ["side_delts"], secondaryMuscles: ["traps","front_delts"]
    },

    // ── VERTICAL PUSH (HOME LADDER) ──
    home_pike_pushup: {
      id: "home_pike_pushup", name: "Pike Push-Up", pattern: "vertical_push", loc: "home", equipment: "No equipment",
      cues: ["Hips high in an inverted V; lower crown of head forward of hands.", "Press back up smoothly through shoulders."],
      diagram: "pushup", repRange: [6, 12], restSec: 75, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["shoulder", "wrist", "elbow"], compound: true, ladderPrev: "home_wall_slide",
      primaryMuscles: ["front_delts","side_delts"], secondaryMuscles: ["triceps","traps","abs"]
    },
    home_wall_slide: {
      id: "home_wall_slide", name: "Wall Angels / Scapular Slides", pattern: "vertical_push", loc: "home", equipment: "Wall",
      cues: ["Keep ribs, elbows and wrists gently grazing the wall as you reach up.", "Zero joint strain—builds overhead mobility and upper-back endurance."],
      diagram: "press", repRange: [10, 15], restSec: 45, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false, ladderNext: "home_pike_pushup",
      primaryMuscles: ["side_delts","upper_back"], secondaryMuscles: ["rear_delts","traps"]
    },

    // ── HORIZONTAL PULL (GYM) ──
    gym_cable_row: {
      id: "gym_cable_row", name: "Seated Cable Row", pattern: "horizontal_pull", loc: "gym", equipment: "Cable",
      cues: ["Tall chest; pull handle toward lower ribs while driving elbows back.", "Pause 1 second with shoulder blades squeezed, then extend slowly."],
      diagram: "row", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 75, step: 5,
      jointLoad: ["elbow", "wrist"], compound: true,
      primaryMuscles: ["upper_back","lats"], secondaryMuscles: ["biceps","rear_delts","forearms"]
    },
    gym_db_row: {
      id: "gym_db_row", name: "Single-Arm Dumbbell Row", pattern: "horizontal_pull", loc: "gym", equipment: "Dumbbell + Bench",
      cues: ["Brace hand on bench with flat back; pull elbow toward hip pocket.", "Control the weight down without twisting your torso."],
      diagram: "row", repRange: [8, 12], restSec: 75, isBodyweight: false, perSide: true, startWeight: 40, step: 5,
      jointLoad: ["elbow", "lower_back"], compound: true,
      primaryMuscles: ["lats","upper_back"], secondaryMuscles: ["biceps","rear_delts","forearms"]
    },
    gym_chest_supported_row: {
      id: "gym_chest_supported_row", name: "Chest-Supported Machine Row", pattern: "horizontal_pull", loc: "gym", equipment: "Machine",
      cues: ["Keep chest glued to the pad—removes lower-back fatigue completely.", "Pull elbows back and squeeze between shoulder blades."],
      diagram: "row", repRange: [8, 12], restSec: 75, isBodyweight: false, startWeight: 70, step: 5,
      jointLoad: ["elbow"], compound: true,
      primaryMuscles: ["upper_back","lats"], secondaryMuscles: ["rear_delts","biceps"]
    },
    gym_face_pull: {
      id: "gym_face_pull", name: "Cable Face Pull", pattern: "horizontal_pull", loc: "gym", equipment: "Cable Rope",
      cues: ["Pull rope toward forehead with thumbs rotating back.", "Keep shoulders down; builds posture and rear-shoulder resilience."],
      diagram: "row", repRange: [12, 16], restSec: 60, isBodyweight: false, startWeight: 30, step: 5,
      jointLoad: [], compound: false,
      primaryMuscles: ["rear_delts","upper_back"], secondaryMuscles: ["traps","biceps"]
    },

    // ── HORIZONTAL PULL (HOME LADDER) ──
    home_prone_ytw: {
      id: "home_prone_ytw", name: "Prone Floor Row / W-Raise", pattern: "horizontal_pull", loc: "home", equipment: "No equipment",
      cues: ["Lie face-down, lift chest slightly and drive elbows into a W squeeze.", "Hold each squeeze 2 full seconds—hits mid-back without equipment."],
      diagram: "row", repRange: [12, 16], restSec: 60, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: [], compound: true, ladderNext: "home_towel_row",
      primaryMuscles: ["upper_back","rear_delts"], secondaryMuscles: ["traps","lower_back"]
    },
    home_towel_row: {
      id: "home_towel_row", name: "Doorframe or Table Inverted Row", pattern: "horizontal_pull", loc: "home", equipment: "Sturdy Table / Towel",
      cues: ["Keep body rigid like a plank and pull chest smoothly to your hands.", "Pause at the top; lower slowly for 2 seconds."],
      diagram: "row", repRange: [8, 14], restSec: 75, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["elbow", "wrist"], compound: true, ladderPrev: "home_prone_ytw",
      primaryMuscles: ["upper_back","lats"], secondaryMuscles: ["biceps","forearms","rear_delts"]
    },

    // ── VERTICAL PULL (GYM) ──
    gym_lat_pulldown: {
      id: "gym_lat_pulldown", name: "Lat Pulldown", pattern: "vertical_pull", loc: "gym", equipment: "Cable",
      cues: ["Lean back ~15°, pull bar to upper chest by driving elbows down.", "Control the bar all the way up for a full lat stretch."],
      diagram: "pulldown", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 85, step: 5,
      jointLoad: ["shoulder", "elbow"], compound: true,
      primaryMuscles: ["lats"], secondaryMuscles: ["biceps","upper_back","forearms"]
    },
    gym_neutral_pulldown: {
      id: "gym_neutral_pulldown", name: "Neutral-Grip Lat Pulldown", pattern: "vertical_pull", loc: "gym", equipment: "Cable",
      cues: ["Palms facing each other keeps shoulders in a comfortable track.", "Pull elbows toward ribs and pause 1 second at bottom."],
      diagram: "pulldown", repRange: [8, 12], restSec: 90, isBodyweight: false, startWeight: 85, step: 5,
      jointLoad: ["elbow"], compound: true,
      primaryMuscles: ["lats","upper_back"], secondaryMuscles: ["biceps","forearms"]
    },
    gym_assisted_pullup: {
      id: "gym_assisted_pullup", name: "Assisted Pull-Up", pattern: "vertical_pull", loc: "gym", equipment: "Machine",
      cues: ["Start from a relaxed hang, pull chest toward the bar.", "Lower slowly—focus on control rather than momentum."],
      diagram: "pulldown", repRange: [6, 10], restSec: 90, isBodyweight: false, startWeight: 60, step: 5,
      jointLoad: ["shoulder", "elbow"], compound: true,
      primaryMuscles: ["lats","upper_back"], secondaryMuscles: ["biceps","forearms","abs"]
    },

    // ── VERTICAL PULL (HOME) ──
    home_floor_pullover: {
      id: "home_floor_pullover", name: "Prone Floor Lat Pull-In", pattern: "vertical_pull", loc: "home", equipment: "Towel on Floor",
      cues: ["Lie face-down, arms overhead, then slide elbows down toward ribs.", "Squeeze lats hard for 2 seconds each rep as if doing a pulldown."],
      diagram: "pulldown", repRange: [12, 16], restSec: 60, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: [], compound: true, ladderNext: "home_superman_pull",
      primaryMuscles: ["lats"], secondaryMuscles: ["upper_back","abs","triceps"]
    },
    home_superman_pull: {
      id: "home_superman_pull", name: "Superman Lat Pulldown", pattern: "vertical_pull", loc: "home", equipment: "No equipment",
      cues: ["Lift chest gently off floor, sweep arms from overhead to ribs.", "Keep neck neutral looking at the mat; squeeze lats 2 seconds."],
      diagram: "pulldown", repRange: [12, 18], restSec: 60, isBodyweight: true, startWeight: 0, step: 0,
      jointLoad: ["lower_back"], compound: true, ladderPrev: "home_floor_pullover",
      primaryMuscles: ["upper_back","lower_back"], secondaryMuscles: ["lats","glutes","rear_delts"]
    },

    // ── SINGLE-LEG / LUNGE (GYM) ──
    gym_reverse_lunge: {
      id: "gym_reverse_lunge", name: "Dumbbell Reverse Lunge", pattern: "lunge", loc: "gym", equipment: "Dumbbells",
      cues: ["Step back smoothly; keep front shin near vertical and knee aligned.", "Drive up through your front full foot—gentler on knees than forward lunges."],
      diagram: "lunge", repRange: [8, 12], restSec: 75, isBodyweight: false, perSide: true, startWeight: 25, step: 5,
      jointLoad: ["knee", "hip", "ankle"], compound: true,
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","calves","abs"]
    },
    gym_step_up: {
      id: "gym_step_up", name: "Dumbbell Step-Up", pattern: "lunge", loc: "gym", equipment: "Dumbbells + Box",
      cues: ["Plant full foot on box and stand up without pushing off the back toe.", "Lower slowly over 2 seconds to control knee alignment."],
      diagram: "lunge", repRange: [8, 12], restSec: 75, isBodyweight: false, perSide: true, startWeight: 20, step: 5,
      jointLoad: ["hip", "knee"], compound: true,
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","calves"]
    },
    gym_farmers_carry: {
      id: "gym_farmers_carry", name: "Farmer's Carry", pattern: "lunge", loc: "gym", equipment: "Dumbbells",
      cues: ["Stand tall, ribs stacked over pelvis, shoulders packed back.", "Walk 30–40 seconds with crisp, controlled steps—zero knee impact."],
      diagram: "carry", repRange: [30, 45], restSec: 60, isBodyweight: false, timed: true, startWeight: 40, step: 5,
      jointLoad: ["wrist"], compound: true,
      primaryMuscles: ["forearms","traps"], secondaryMuscles: ["obliques","abs","quads","calves"]
    },

    // ── SINGLE-LEG / LUNGE (HOME) ──
    home_reverse_lunge: {
      id: "home_reverse_lunge", name: "Bodyweight Reverse Lunge", pattern: "lunge", loc: "home", equipment: "No equipment",
      cues: ["Step back softly, lightly hover back knee above floor.", "Push evenly through front foot to return tall."],
      diagram: "lunge", repRange: [10, 15], restSec: 60, isBodyweight: true, perSide: true, startWeight: 0, step: 0,
      jointLoad: ["knee", "hip", "ankle"], compound: true, ladderNext: "home_split_squat",
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","calves"]
    },
    home_split_squat: {
      id: "home_split_squat", name: "Tempo Split Squat", pattern: "lunge", loc: "home", equipment: "No equipment",
      cues: ["Stay in a split stance and lower for 3 full seconds.", "Keep torso tall and drive through front heel."],
      diagram: "lunge", repRange: [10, 14], restSec: 60, isBodyweight: true, perSide: true, startWeight: 0, step: 0,
      jointLoad: ["knee", "hip"], compound: true, ladderPrev: "home_reverse_lunge",
      primaryMuscles: ["quads","glutes"], secondaryMuscles: ["hamstrings","calves"]
    },
    home_march_hold: {
      id: "home_march_hold", name: "Single-Leg Balance March", pattern: "lunge", loc: "home", equipment: "No equipment",
      cues: ["Drive one knee to hip height and pause 2 seconds with tall posture.", "Zero knee strain—builds hip stability and balance."],
      diagram: "lunge", repRange: [10, 14], restSec: 45, isBodyweight: true, perSide: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false,
      primaryMuscles: ["abs","glutes"], secondaryMuscles: ["quads","obliques","calves"]
    },

    // ── CORE (GYM & HOME) ──
    gym_dead_bug: {
      id: "gym_dead_bug", name: "Dead Bug", pattern: "core", loc: "gym", equipment: "Mat",
      cues: ["Press lower back gently into the floor—do not let it arch.", "Exhale slowly as opposite arm and leg extend out."],
      diagram: "plank", repRange: [8, 12], restSec: 45, isBodyweight: true, perSide: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false,
      primaryMuscles: ["abs"], secondaryMuscles: ["obliques"]
    },
    gym_pallof_press: {
      id: "gym_pallof_press", name: "Cable Pallof Press", pattern: "core", loc: "gym", equipment: "Cable",
      cues: ["Stand sideways to cable; press handle straight out from chest.", "Resist rotation for 2 seconds—braces deep core with zero back strain."],
      diagram: "plank", repRange: [10, 14], restSec: 45, isBodyweight: false, perSide: true, startWeight: 20, step: 5,
      jointLoad: [], compound: false,
      primaryMuscles: ["obliques","abs"], secondaryMuscles: ["front_delts","glutes"]
    },
    gym_plank: {
      id: "gym_plank", name: "Forearm Plank", pattern: "core", loc: "gym", equipment: "Mat",
      cues: ["Elbows under shoulders, glutes squeezed, ribs pulled down.", "Keep steady nasal breaths—stop if lower back starts to sag."],
      diagram: "plank", repRange: [30, 60], restSec: 45, isBodyweight: true, timed: true, startWeight: 0, step: 0,
      jointLoad: ["shoulder"], compound: false,
      primaryMuscles: ["abs"], secondaryMuscles: ["obliques","front_delts","glutes"]
    },
    home_dead_bug: {
      id: "home_dead_bug", name: "Dead Bug", pattern: "core", loc: "home", equipment: "No equipment",
      cues: ["Keep lower back glued to the floor throughout every rep.", "Move slowly on a 3-second exhale as opposite limbs reach out."],
      diagram: "plank", repRange: [8, 12], restSec: 45, isBodyweight: true, perSide: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false, ladderNext: "home_plank",
      primaryMuscles: ["abs"], secondaryMuscles: ["obliques"]
    },
    home_plank: {
      id: "home_plank", name: "Forearm Plank", pattern: "core", loc: "home", equipment: "No equipment",
      cues: ["Squeeze glutes and pull elbows gently toward toes to fire abs.", "Straight line ear to ankle; breathe steadily."],
      diagram: "plank", repRange: [30, 60], restSec: 45, isBodyweight: true, timed: true, startWeight: 0, step: 0,
      jointLoad: ["shoulder"], compound: false, ladderPrev: "home_dead_bug", ladderNext: "home_side_plank",
      primaryMuscles: ["abs"], secondaryMuscles: ["obliques","front_delts","glutes"]
    },
    home_side_plank: {
      id: "home_side_plank", name: "Side Plank", pattern: "core", loc: "home", equipment: "No equipment",
      cues: ["Stack elbow under shoulder and lift hips into a straight line.", "Keep neck neutral and hold steady on each side."],
      diagram: "plank", repRange: [25, 45], restSec: 45, isBodyweight: true, timed: true, perSide: true, startWeight: 0, step: 0,
      jointLoad: ["shoulder"], compound: false, ladderPrev: "home_plank",
      primaryMuscles: ["obliques"], secondaryMuscles: ["abs","side_delts","glutes"]
    },

    // ── CONDITIONING (GYM & HOME) ──
    gym_incline_walk: {
      id: "gym_incline_walk", name: "Incline Treadmill Walk (Zone 2)", pattern: "conditioning", loc: "gym", equipment: "Treadmill",
      cues: ["Set 6–10% incline at 3.0–3.5 mph; conversational breathing pace.", "Avoid holding the handrails—let legs and core do the work."],
      diagram: "cardio", repRange: [10, 15], restSec: 30, isBodyweight: true, timedMinutes: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false,
      primaryMuscles: ["calves","glutes"], secondaryMuscles: ["quads","hamstrings"]
    },
    gym_bike_intervals: {
      id: "gym_bike_intervals", name: "Stationary Bike Intervals", pattern: "conditioning", loc: "gym", equipment: "Bike",
      cues: ["Alternate 45 sec brisk effort with 45 sec easy spin.", "Smooth cadence; builds aerobic capacity with zero joint impact."],
      diagram: "cardio", repRange: [8, 12], restSec: 30, isBodyweight: true, timedMinutes: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false,
      primaryMuscles: ["quads","calves"], secondaryMuscles: ["hamstrings","glutes"]
    },
    gym_rower_steady: {
      id: "gym_rower_steady", name: "Rowing Machine Steady Pace", pattern: "conditioning", loc: "gym", equipment: "Rower",
      cues: ["Drive with legs first, then lean back and pull handle to lower ribs.", "Keep stroke rate controlled around 22–26 strokes per minute."],
      diagram: "cardio", repRange: [10, 15], restSec: 30, isBodyweight: true, timedMinutes: true, startWeight: 0, step: 0,
      jointLoad: ["lower_back"], compound: false,
      primaryMuscles: ["upper_back","lats","quads"], secondaryMuscles: ["hamstrings","biceps","abs"]
    },
    home_emom_cardio: {
      id: "home_emom_cardio", name: "Low-Impact Conditioning Circuit", pattern: "conditioning", loc: "home", equipment: "No equipment",
      cues: ["Cycle 40s brisk step-jacks, 40s shadow boxing, 40s fast march, 60s rest.", "Steady heart rate where you can still speak short sentences."],
      diagram: "cardio", repRange: [8, 12], restSec: 30, isBodyweight: true, timedMinutes: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false,
      primaryMuscles: ["quads","glutes","calves"], secondaryMuscles: ["abs","front_delts"]
    },
    home_brisk_walk: {
      id: "home_brisk_walk", name: "Brisk Outdoor Walk (Zone 2)", pattern: "conditioning", loc: "home", equipment: "No equipment",
      cues: ["Walk at a purposeful pace where breathing is deeper but steady.", "Counts directly toward fat loss, endurance, and active recovery."],
      diagram: "cardio", repRange: [20, 35], restSec: 30, isBodyweight: true, timedMinutes: true, startWeight: 0, step: 0,
      jointLoad: [], compound: false,
      primaryMuscles: ["calves","glutes"], secondaryMuscles: ["quads","hamstrings"]
    }
  };

  // Targeted Dynamic Warm-Up drills matched to each day
  var WARMUPS = {
    A: [
      { id: "wu_a1", name: "Brisk Walk or Easy March", duration: "2 min", cue: "Raise body temperature and loosen joints smoothly." },
      { id: "wu_a2", name: "World's Greatest Stretch", duration: "4 / side", cue: "Open hips and thoracic spine before squatting and pressing." },
      { id: "wu_a3", name: "Band or Arm Circles + Scapular Squeezes", duration: "10 reps", cue: "Wake up shoulder blades for benching and rowing." },
      { id: "wu_a4", name: "Bodyweight Squat Ramp-Up", duration: "8 reps", cue: "Groove depth and ankle mobility before your first working set." }
    ],
    B: [
      { id: "wu_b1", name: "Easy Cardio Pulse Raiser", duration: "2 min", cue: "Light bike, row, or brisk march to warm blood flow." },
      { id: "wu_b2", name: "Hip Hinge Good-Mornings", duration: "10 reps", cue: "Hands behind head; push hips back to prime hamstrings." },
      { id: "wu_b3", name: "Thoracic Openers & Overhead Reach", duration: "6 / side", cue: "Prep upper back and shoulders for pulldowns and overhead press." },
      { id: "wu_b4", name: "Glute Bridge Activation", duration: "10 reps", cue: "Fire glutes cleanly before hinging." }
    ],
    C: [
      { id: "wu_c1", name: "Brisk Walk or Easy Bike", duration: "2 min", cue: "Gradually elevate heart rate." },
      { id: "wu_c2", name: "Alternating Reverse Lunge Reach", duration: "5 / side", cue: "Open hip flexors and prime single-leg balance." },
      { id: "wu_c3", name: "Wall Slides or Arm Sweeps", duration: "10 reps", cue: "Warm up shoulders for incline pressing and rows." },
      { id: "wu_c4", name: "Dead Bug Core Brace", duration: "6 / side", cue: "Lock in rib-to-pelvis stability before lifting." }
    ],
    D: [
      { id: "wu_d1", name: "Easy Warm-Up Pace", duration: "3 min", cue: "Start gently and let breathing settle into rhythm." },
      { id: "wu_d2", name: "Ankle, Hip & Shoulder Mobility", duration: "2 min", cue: "Smooth circles through ankles, hips, and shoulders." }
    ]
  };

  // Targeted Cool-Down stretches matched to each day
  var COOLDOWNS = {
    A: [
      { id: "cd_a1", name: "Doorway or Wall Chest Stretch", duration: "30s / side", cue: "Open pecs and front shoulders after pressing." },
      { id: "cd_a2", name: "Kneeling Hip Flexor Stretch", duration: "30s / side", cue: "Tuck pelvis slightly to release quads and hips." },
      { id: "cd_a3", name: "Slow Nasal Breathing", duration: "60 sec", cue: "4s inhale, 6s exhale to shift your nervous system into recovery." }
    ],
    B: [
      { id: "cd_b1", name: "Seated or Standing Hamstring Stretch", duration: "30s / side", cue: "Long spine; gentle pull after hinge work." },
      { id: "cd_b2", name: "Child's Pose Lat Stretch", duration: "45 sec", cue: "Reach fingertips forward and sink hips back to decompress lats." },
      { id: "cd_b3", name: "Slow Recovery Breathing", duration: "60 sec", cue: "Drop heart rate smoothly before heading out." }
    ],
    C: [
      { id: "cd_c1", name: "Figure-4 Glute Stretch", duration: "30s / side", cue: "Release hips and glutes after single-leg work." },
      { id: "cd_c2", name: "Cross-Body Shoulder & Upper Back Stretch", duration: "30s / side", cue: "Ease upper-body tension." },
      { id: "cd_c3", name: "Slow Nasal Breathing", duration: "60 sec", cue: "Finish calm; hydrate and aim for a solid protein meal soon." }
    ],
    D: [
      { id: "cd_d1", name: "Easy Cool-Down Walk", duration: "2 min", cue: "Bring heart rate down gradually." },
      { id: "cd_d2", name: "Calf & Hip Flexor Stretch", duration: "30s / side", cue: "Keep legs fresh for your next lifting day." }
    ]
  };

  PT.PATTERNS = PATTERNS;
  PT.MUSCLE_GROUPS = MUSCLE_GROUPS;
  PT.JOINTS = JOINTS;
  PT.EXERCISES = EXERCISES;
  PT.WARMUPS = WARMUPS;
  PT.COOLDOWNS = COOLDOWNS;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      MUSCLE_GROUPS: MUSCLE_GROUPS, PATTERNS: PATTERNS, JOINTS: JOINTS, EXERCISES: EXERCISES, WARMUPS: WARMUPS, COOLDOWNS: COOLDOWNS };
  }
})(typeof window !== "undefined" ? window : globalThis);
