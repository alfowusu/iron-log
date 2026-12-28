// Personal Trainer — exercise-specific How-To steps & demo media lookup
(function (root) {
  var PT = root.PT = root.PT || {};

  // Which exercises ship a realistic Start (0) / Peak (1) photo pair in media/exercises/.
  var DEMO_MEDIA = {
    gym_goblet_squat: 1, gym_leg_press: 1, gym_back_squat: 1, gym_box_squat: 1,
    home_bw_squat: 1, home_tempo_squat: 1, home_bulgarian_squat: 1, home_wall_sit: 1,
    gym_db_rdl: 1, gym_hip_thrust: 1, gym_leg_curl: 1, gym_kb_swing: 1,
    home_glute_bridge: 1, home_single_leg_bridge: 1, home_hamstring_walkout: 1,
    gym_db_bench: 1, gym_incline_db_press: 1, gym_machine_chest_press: 1, gym_cable_flye: 1,
    home_incline_pushup: 1, home_pushup: 1, home_decline_pushup: 1, home_floor_squeeze: 1,
    gym_db_ohp: 1, gym_landmine_press: 1, gym_lateral_raise: 1, home_pike_pushup: 1, home_wall_slide: 1,
    gym_cable_row: 1, gym_db_row: 1, gym_chest_supported_row: 1, gym_face_pull: 1,
    home_prone_ytw: 1, home_towel_row: 1,
    gym_lat_pulldown: 1, gym_neutral_pulldown: 1, gym_assisted_pullup: 1,
    home_floor_pullover: 1, home_superman_pull: 1,
    gym_reverse_lunge: 1, gym_step_up: 1, gym_farmers_carry: 1,
    home_reverse_lunge: 1, home_split_squat: 1, home_march_hold: 1,
    gym_dead_bug: 1, gym_pallof_press: 1, gym_plank: 1,
    home_dead_bug: 1, home_plank: 1, home_side_plank: 1,
    gym_incline_walk: 1, gym_bike_intervals: 1, gym_rower_steady: 1,
    home_emom_cardio: 1, home_brisk_walk: 1
  };

  function demoImageSrc(exerciseId, frame) {
    if (!exerciseId || !DEMO_MEDIA[exerciseId]) return null;
    return "./media/exercises/" + exerciseId + "_" + (frame ? 1 : 0) + ".webp";
  }

  var squatFinish = "Drive through your whole foot to stand tall, without letting your knees cave in.";
  var HOWTO_STEPS = {
    gym_goblet_squat: [
      "Hold one dumbbell vertically against your chest, elbows tucked in, feet about shoulder-width apart.",
      "Brace your core, then sit your hips down and back between your heels, keeping your chest tall.",
      "Lower until your thighs are about parallel to the floor, knees tracking over your mid-foot.",
      squatFinish
    ],
    gym_leg_press: [
      "Sit back into the pad and place your feet shoulder-width apart on the middle of the platform.",
      "Release the safeties and lower the platform under control until your knees reach about 90°.",
      "Keep your lower back and hips pressed flat against the pad the whole time—no rounding.",
      "Press the platform away through your whole foot, stopping just short of locking your knees."
    ],
    gym_back_squat: [
      "Set the bar on your upper back, grip it firmly, and step back with feet about shoulder-width apart.",
      "Take a big breath into your belly and brace, then sit down and back with your chest tall.",
      "Descend until your thighs are about parallel, keeping knees in line with your toes.",
      "Drive evenly through your whole foot to stand tall and exhale at the top."
    ],
    gym_box_squat: [
      "Stand facing away from a bench, holding a dumbbell at your chest, feet shoulder-width apart.",
      "Sit your hips back and down under control until you lightly touch the bench—don't plop down.",
      "Keep your shins fairly vertical and your weight in your heels while you tap the bench.",
      "Drive through your heels to stand back up tall and squeeze your glutes."
    ],
    home_bw_squat: [
      "Stand with feet shoulder-width apart, toes turned slightly out, arms out in front for balance.",
      "Reach your hips back and down as if sitting into a chair, keeping your heels planted.",
      "Lower under control for about 2 seconds until your thighs are near parallel.",
      "Drive through your whole foot to stand tall and finish with your hips fully extended."
    ],
    home_tempo_squat: [
      "Stand with feet shoulder-width apart, toes slightly out, and brace your core.",
      "Lower into the squat slowly, counting 3 full seconds on the way down.",
      "Pause for 1 second at the bottom with your thighs near parallel and knees tracking over toes.",
      "Stand up crisply without letting your knees cave inward."
    ],
    home_bulgarian_squat: [
      "Stand about two feet in front of a chair or couch and rest the top of one foot on it behind you.",
      "Keep about 80% of your weight in your front mid-foot, torso tall with a slight forward lean.",
      "Lower straight down until your back knee hovers just above the floor.",
      "Push through your front foot to stand back up. Finish all reps, then switch legs."
    ],
    home_wall_sit: [
      "Stand with your back flat against a wall and walk your feet forward about two feet.",
      "Slide down the wall until your knees are bent about 90° and your thighs are near parallel.",
      "Press your lower back into the wall, keep your knees over your ankles, and breathe steadily.",
      "Hold for the target time, then slide back up the wall to stand. Sit higher if your knees prefer."
    ],
    gym_db_rdl: [
      "Stand tall holding dumbbells in front of your thighs, feet hip-width apart, knees softly bent.",
      "Push your hips straight back and let the dumbbells trace down your thighs, back flat.",
      "Stop when you feel a strong hamstring stretch, usually just below the knees.",
      "Drive your hips forward to stand tall and squeeze your glutes at the top."
    ],
    gym_hip_thrust: [
      "Sit on the floor with your upper back against a bench and a barbell or dumbbell across your hips.",
      "Plant your feet flat, about hip-width apart, tuck your chin, and keep your ribs down.",
      "Drive through your heels to lift your hips until your thighs are parallel to the floor.",
      "Squeeze your glutes hard for 1 second at the top, then lower under control."
    ],
    gym_leg_curl: [
      "Adjust the machine so the pad rests just above your heels, and lock your hips into the seat or bench.",
      "Curl your heels toward your glutes in a smooth arc, keeping your hips down.",
      "Squeeze your hamstrings briefly at the end of the curl.",
      "Take 2 full seconds to return to the start without letting the weight stack slam."
    ],
    gym_kb_swing: [
      "Attach a rope to the low cable and stand facing away from the stack, rope between your legs.",
      "Hinge your hips far back with a flat back and long arms, letting the cable pull your hands back.",
      "Snap your hips forward to stand tall, keeping your arms long.",
      "Squeeze your glutes at the top without leaning back, then hinge back again under control."
    ],
    home_glute_bridge: [
      "Lie on your back with knees bent, feet flat and hip-width apart, heels close to your glutes.",
      "Brace your core gently and drive through your heels to lift your hips toward the ceiling.",
      "At the top, tilt your pelvis slightly under and squeeze your glutes—don't arch your lower back.",
      "Pause for 2 seconds at the top, then lower your hips slowly back to the floor."
    ],
    home_single_leg_bridge: [
      "Lie on your back with knees bent and feet flat, then lift one leg so the knee points up.",
      "Drive through the planted heel to lift your hips until your body is straight from shoulders to knee.",
      "Keep your hips level from side to side—don't let one side drop.",
      "Lower slowly for 2 seconds, lightly tap the floor, and repeat. Switch legs after the set."
    ],
    home_hamstring_walkout: [
      "Lie on your back, knees bent, and lift your hips into a high glute bridge.",
      "Keeping your hips high, take tiny steps with your heels, walking your feet out away from you.",
      "Walk out as far as you can while keeping your ribs down and glutes braced.",
      "Take tiny heel steps back in to the start, then lower your hips with control."
    ],
    gym_db_bench: [
      "Lie on a flat bench holding dumbbells at chest level, feet flat, shoulder blades pinched lightly back.",
      "Keep your elbows about 45° from your torso rather than flared straight out.",
      "Press the dumbbells up over your chest until your arms are straight.",
      "Lower slowly until the dumbbells reach chest level, then press smoothly up again."
    ],
    gym_incline_db_press: [
      "Set the bench to about 30° and sit back holding dumbbells at upper-chest level.",
      "Keep your forearms vertical under the dumbbells and your shoulder blades set back.",
      "Press the dumbbells up and slightly together without banging them at the top.",
      "Lower under control to a full stretch at the bottom, then press again."
    ],
    gym_machine_chest_press: [
      "Adjust the seat so the handles line up with your mid-chest.",
      "Sit tall with your back against the pad and shoulders down, away from your ears.",
      "Press the handles forward until your arms are straight, without locking hard.",
      "Bring the handles back slowly until you feel a gentle chest stretch."
    ],
    gym_cable_flye: [
      "Set both pulleys at about shoulder height, take a handle in each hand, and step forward into a split stance.",
      "Start with arms out to your sides, a soft bend in your elbows that stays fixed.",
      "Bring your hands together in front of your chest as if hugging a big tree.",
      "Squeeze your chest, then let your arms open back slowly until your hands line up with your shoulders."
    ],
    home_incline_pushup: [
      "Place your hands on a sturdy counter or bench, slightly wider than your shoulders.",
      "Walk your feet back so your body forms a straight line from head to heels; squeeze glutes and core.",
      "Lower your chest to the edge with elbows tucked about 45° from your body.",
      "Press back up to straight arms. The higher the surface, the easier the push-up."
    ],
    home_pushup: [
      "Start in a high plank with hands just outside shoulder width, body straight from head to heels.",
      "Brace your core and squeeze your glutes so your body moves as one piece.",
      "Lower under control until your chest hovers just above the floor, elbows tucked about 45°.",
      "Press back up to full lockout. Drop to your knees if your hips start to sag."
    ],
    home_decline_pushup: [
      "Place your feet on a sturdy chair or step and your hands on the floor, slightly wider than shoulders.",
      "Brace your core so your hips don't sag and your body stays in one straight line.",
      "Lower for about 2 seconds until your chest is just above the floor.",
      "Press your hands through the floor to return to straight arms."
    ],
    home_floor_squeeze: [
      "Stand or sit tall and press your palms firmly together in front of your chest.",
      "Keep your shoulders relaxed and down, away from your ears.",
      "Squeeze your palms together and hold the tension for 20–30 seconds while breathing steadily.",
      "Relax, shake out your arms, and repeat. This is a joint-friendly option when wrists or shoulders ache."
    ],
    gym_db_ohp: [
      "Sit tall on a bench with back support, dumbbells at shoulder height, palms facing forward.",
      "Keep your elbows slightly in front of your shoulders and brace your ribs down.",
      "Press the dumbbells overhead until your arms are straight, without arching your lower back.",
      "Lower slowly back to shoulder height and repeat."
    ],
    gym_landmine_press: [
      "Kneel on one knee with the other foot forward, holding the end of the landmine bar (or a dumbbell with palms facing in) at shoulder height.",
      "Brace your core and keep your ribs down.",
      "Press up and slightly forward along a gentle arc until your arm is straight.",
      "Lower slowly back to your shoulder. Finish all reps, then switch sides."
    ],
    gym_lateral_raise: [
      "Stand tall with a dumbbell in each hand at your sides, palms facing in.",
      "Raise the dumbbells out to the sides, leading with your elbows slightly in front of your torso.",
      "Stop at shoulder height without shrugging your traps.",
      "Lower slowly for 2 seconds back to your sides."
    ],
    home_pike_pushup: [
      "Start in a push-up position, then walk your feet toward your hands and lift your hips into an inverted V.",
      "Keep your legs as straight as comfortable and your head between your arms.",
      "Bend your elbows to lower the crown of your head toward the floor, slightly in front of your hands.",
      "Press back up through your shoulders to the pike position."
    ],
    home_wall_slide: [
      "Stand with your back against a wall, feet a few inches out, and press your lower back gently toward the wall.",
      "Raise your arms into a goalpost shape with elbows bent 90°, keeping arms and wrists touching the wall.",
      "Slide your arms slowly up the wall toward overhead, keeping ribs, elbows, and wrists in contact.",
      "Slide back down to the goalpost position with control and repeat."
    ],
    gym_cable_row: [
      "Sit tall at the cable row with feet on the platform, knees slightly bent, and grab the handle with arms extended.",
      "Keep your chest tall and back straight—avoid rocking backward.",
      "Pull the handle toward your lower ribs, driving your elbows back.",
      "Pause 1 second with your shoulder blades squeezed, then extend your arms slowly."
    ],
    gym_db_row: [
      "Place one knee and the same-side hand on a bench, with your back flat and a dumbbell in the other hand.",
      "Let the dumbbell hang straight down with your arm extended.",
      "Pull your elbow up toward your hip pocket, keeping your torso still.",
      "Lower the dumbbell under control without twisting. Finish all reps, then switch sides."
    ],
    gym_chest_supported_row: [
      "Adjust the seat so your chest rests firmly against the pad and grab the handles.",
      "Keep your chest glued to the pad—this takes strain off your lower back.",
      "Pull the handles back by driving your elbows behind you.",
      "Squeeze between your shoulder blades, then return slowly to the stretch."
    ],
    gym_face_pull: [
      "Set a rope attachment at about face height and hold it with thumbs pointing back.",
      "Step back until the cable is taut, arms extended, and stand tall.",
      "Pull the rope toward your forehead, spreading the ends apart and rotating your thumbs back.",
      "Keep your shoulders down, squeeze your rear shoulders, then return slowly."
    ],
    home_prone_ytw: [
      "Lie face down on a mat with your forehead resting down and arms bent, hands near your shoulders.",
      "Lift your chest slightly off the floor, keeping your neck neutral.",
      "Pull your elbows back and out so your arms form a W, squeezing your shoulder blades together.",
      "Hold the squeeze for 2 seconds, then lower with control and repeat."
    ],
    home_towel_row: [
      "Lie under a sturdy table and grip the edge with both hands, or loop a towel around a secure anchor.",
      "Keep your body rigid like a plank, heels on the floor, arms straight.",
      "Pull your chest up toward your hands, keeping your hips in line.",
      "Pause at the top, then lower slowly for 2 seconds."
    ],
    gym_lat_pulldown: [
      "Sit at the lat pulldown with your thighs secured under the pads and grip the bar wider than your shoulders.",
      "Lean back slightly, about 15°, with your chest tall.",
      "Pull the bar down to your upper chest by driving your elbows down toward your sides.",
      "Control the bar all the way back up for a full lat stretch."
    ],
    gym_neutral_pulldown: [
      "Attach a neutral-grip (parallel) handle and sit with your thighs secured under the pads.",
      "Grip the handles with palms facing each other and arms extended overhead.",
      "Pull the handles down toward your upper chest, driving your elbows toward your ribs.",
      "Pause 1 second at the bottom, then return slowly to the full stretch."
    ],
    gym_assisted_pullup: [
      "Set the assistance level, then kneel or step onto the pad and grip the bar slightly wider than your shoulders.",
      "Start from a relaxed hang with arms straight.",
      "Pull yourself up by driving your elbows down until your chin approaches the bar.",
      "Lower slowly under control rather than dropping. Less assistance makes it harder."
    ],
    home_floor_pullover: [
      "Lie face down on a mat with arms extended overhead, holding a towel or just reaching long.",
      "Keep your forehead near the mat and your neck neutral.",
      "Bend your elbows and pull them down toward your ribs, as if doing a pulldown.",
      "Squeeze your lats hard for 2 seconds, then slide your arms back overhead."
    ],
    home_superman_pull: [
      "Lie face down with arms extended overhead and legs straight.",
      "Gently lift your chest off the floor, looking down at the mat to keep your neck neutral.",
      "Sweep your arms from overhead down toward your ribs, bending your elbows as they come in.",
      "Squeeze your lats for 2 seconds, then reach your arms back overhead and lower."
    ],
    gym_reverse_lunge: [
      "Stand tall holding dumbbells at your sides, feet hip-width apart.",
      "Step one foot back smoothly and lower until both knees are bent about 90°.",
      "Keep your front shin close to vertical and your front knee in line with your toes.",
      "Drive up through your front foot to return to standing, then switch legs."
    ],
    gym_step_up: [
      "Stand facing a sturdy box or bench, holding dumbbells at your sides.",
      "Place one whole foot on the box and press through that foot to stand up on it.",
      "Avoid pushing off with your back toe—make the top leg do the work.",
      "Lower slowly over 2 seconds, keeping your knee aligned over your toes. Switch legs."
    ],
    gym_farmers_carry: [
      "Stand between two heavy dumbbells, hinge down with a flat back, and pick them up.",
      "Stand tall with ribs stacked over your pelvis and shoulders packed back and down.",
      "Walk with short, crisp, controlled steps for 30–40 seconds.",
      "Set the dumbbells down with a hip hinge. Keep your grip firm and torso steady throughout."
    ],
    home_reverse_lunge: [
      "Stand tall with feet hip-width apart and hands on your hips or out for balance.",
      "Step one foot back softly and lower until your back knee lightly hovers above the floor.",
      "Keep your front knee tracking over your toes and your torso tall.",
      "Push evenly through your front foot to return to standing, then switch legs."
    ],
    home_split_squat: [
      "Step into a split stance with one foot forward and one foot back, torso tall.",
      "Lower straight down for 3 full seconds until both knees are bent about 90°.",
      "Keep your front knee over your mid-foot and your weight through your front heel.",
      "Drive through your front heel to rise back up, staying in the split stance. Switch legs after the set."
    ],
    home_march_hold: [
      "Stand tall with feet hip-width apart, arms relaxed or bent for balance.",
      "Shift your weight onto one leg and drive the other knee up to hip height.",
      "Pause for 2 seconds at the top, staying tall and steady without wobbling.",
      "Lower the foot with control and repeat, then switch legs."
    ],
    gym_dead_bug: [
      "Lie on your back with arms reaching straight up and knees bent 90° over your hips.",
      "Press your lower back gently into the floor and brace your core.",
      "Slowly extend one arm overhead and the opposite leg out long, keeping your back flat.",
      "Return to the start and switch sides. Move slowly and keep breathing."
    ],
    home_dead_bug: [
      "Lie on your back with arms reaching straight up and knees bent 90° over your hips.",
      "Press your lower back gently into the floor and brace your core.",
      "Slowly extend one arm overhead and the opposite leg out long, keeping your back flat.",
      "Return to the start and switch sides. Move slowly and keep breathing."
    ],
    gym_pallof_press: [
      "Set a cable at chest height, stand sideways to the machine, and hold the handle at your chest with both hands.",
      "Step away until the cable is taut, feet shoulder-width apart, knees soft.",
      "Press the handle straight out in front of your chest, resisting the pull to rotate.",
      "Hold for a moment, then bring the handle back to your chest. Switch sides after the set."
    ],
    gym_plank: [
      "Lie face down, then prop yourself on your forearms with elbows directly under your shoulders.",
      "Extend your legs back so you rest on your forearms and toes.",
      "Make a straight line from head to heels—squeeze glutes and brace your core so hips don't sag or pike.",
      "Breathe steadily and hold for the target time."
    ],
    home_plank: [
      "Lie face down, then prop yourself on your forearms with elbows directly under your shoulders.",
      "Extend your legs back so you rest on your forearms and toes.",
      "Make a straight line from head to heels—squeeze glutes and brace your core so hips don't sag or pike.",
      "Breathe steadily and hold for the target time."
    ],
    home_side_plank: [
      "Lie on your side with legs straight and prop yourself on your forearm, elbow under your shoulder.",
      "Lift your hips until your body forms a straight line from head to feet.",
      "Keep your neck neutral and your hips from sagging or rolling forward.",
      "Hold for the target time, then switch sides."
    ],
    gym_incline_walk: [
      "Set the treadmill to a 6–10% incline and a speed of about 3.0–3.5 mph.",
      "Walk tall with a natural arm swing, breathing at a pace where you can still talk.",
      "Avoid holding the handrails—let your legs and core do the work.",
      "Keep going for the planned minutes, then lower the incline before stepping off."
    ],
    gym_bike_intervals: [
      "Adjust the seat so your knee is slightly bent at the bottom of the pedal stroke.",
      "Warm up with an easy spin for 2–3 minutes.",
      "Alternate 45 seconds of brisk effort with 45 seconds of easy spinning.",
      "Keep a smooth cadence. This builds aerobic fitness with zero joint impact."
    ],
    gym_rower_steady: [
      "Sit tall, strap your feet in, and hold the handle with arms extended and knees bent.",
      "Drive with your legs first, then lean back slightly and pull the handle to your lower ribs.",
      "Return in reverse order: arms out, lean forward, then bend your knees.",
      "Keep a controlled stroke rate of about 22–26 strokes per minute."
    ],
    home_emom_cardio: [
      "Clear some floor space and set a timer for 40-second work rounds.",
      "Round 1: brisk step-jacks—step one foot out and raise your arms, no jumping.",
      "Round 2: shadow boxing. Round 3: fast march in place. Then rest 60 seconds.",
      "Repeat the circuit for the planned minutes, keeping a pace where you can still speak short sentences."
    ],
    home_brisk_walk: [
      "Stand tall and start walking at a purposeful pace.",
      "Swing your arms naturally and take comfortable, even strides.",
      "Keep breathing deeper but steady—fast enough to raise your heart rate while still able to talk.",
      "Continue for the planned minutes. Hills or a faster pace add intensity."
    ]
  };

  function getHowToSteps(ex) {
    if (!ex) return [];
    if (HOWTO_STEPS[ex.id]) return HOWTO_STEPS[ex.id].slice();
    // Custom exercises: use the user's own cue plus two general coaching steps.
    var out = ["Set up in a stable, balanced position and brace your core gently."];
    (ex.cues || []).forEach(function (c) { if (c) out.push(c); });
    out.push("Move with control, exhale through the effort, and stop 1–3 reps before your form breaks down.");
    return out;
  }


  // Looping motion demos in media/motion/. Some warm-ups and cool-downs reuse a matching exercise clip.
  var MOTION_ALIAS = {
    wu_a1: "wu_walk", wu_b1: "wu_walk", wu_c1: "wu_walk", wu_d1: "wu_walk",
    cd_a3: "cd_breath", cd_b3: "cd_breath", cd_c3: "cd_breath"
  };
  var MOTION_FILES = {
    gym_goblet_squat:1, gym_leg_press:1, gym_back_squat:1, gym_box_squat:1,
    home_bw_squat:1, home_tempo_squat:1, home_bulgarian_squat:1, home_wall_sit:1,
    gym_db_rdl:1, gym_hip_thrust:1, gym_leg_curl:1, gym_kb_swing:1,
    home_glute_bridge:1, home_single_leg_bridge:1, home_hamstring_walkout:1,
    gym_db_bench:1, gym_incline_db_press:1, gym_machine_chest_press:1, gym_cable_flye:1,
    home_incline_pushup:1, home_pushup:1, home_decline_pushup:1, home_floor_squeeze:1,
    gym_db_ohp:1, gym_landmine_press:1, gym_lateral_raise:1, home_pike_pushup:1, home_wall_slide:1,
    gym_cable_row:1, gym_db_row:1, gym_chest_supported_row:1, gym_face_pull:1,
    home_prone_ytw:1, home_towel_row:1,
    gym_lat_pulldown:1, gym_neutral_pulldown:1, gym_assisted_pullup:1,
    home_floor_pullover:1, home_superman_pull:1,
    gym_reverse_lunge:1, gym_step_up:1, gym_farmers_carry:1,
    home_reverse_lunge:1, home_split_squat:1, home_march_hold:1,
    gym_dead_bug:1, gym_pallof_press:1, gym_plank:1,
    home_dead_bug:1, home_plank:1, home_side_plank:1,
    gym_incline_walk:1, gym_bike_intervals:1, gym_rower_steady:1,
    home_emom_cardio:1, home_brisk_walk:1,
    wu_a2:1, wu_a3:1, wu_a4:1, wu_b2:1, wu_b3:1, wu_b4:1, wu_c2:1, wu_c3:1, wu_c4:1, wu_d2:1, wu_walk:1,
    cd_a1:1, cd_a2:1, cd_b1:1, cd_b2:1, cd_c1:1, cd_c2:1, cd_d1:1, cd_d2:1, cd_breath:1
  };

  function motionKey(id) {
    if (!id) return null;
    var key = MOTION_ALIAS[id] || id;
    return MOTION_FILES[key] ? key : null;
  }
  function motionVideoSrc(id) {
    var key = motionKey(id);
    return key ? ("./media/motion/" + key + ".mp4?v=pt-v21") : null;
  }
  function motionPosterSrc(id) {
    var key = motionKey(id);
    if (!key) return null;
    return "./media/motion/" + key + ".webp?v=pt-v21";
  }

  var PREP_STEPS = {
    wu_a1: ["Walk briskly or march in place for about 2 minutes.", "Swing your arms naturally and keep your breathing easy.", "Stop while you feel warm, not tired."],
    wu_a2: ["Step into a long lunge and place both hands on the floor inside the front foot.", "Drop the back knee slightly, then rotate the inside arm up toward the ceiling.", "Return the hand down, stand, and switch sides."],
    wu_a3: ["Stand tall and sweep both arms in smooth circles, forward then backward.", "Keep the circles controlled, not flung.", "Finish by squeezing your shoulder blades together for a second, then relax."],
    wu_a4: ["Stand with feet about shoulder-width apart.", "Sit down into an easy bodyweight squat, chest tall.", "Stand back up smoothly and repeat for 8 relaxed reps."],
    wu_b1: ["Use a light bike, row, or brisk march for about 2 minutes.", "Keep the pace easy enough to breathe through your nose or speak.", "Finish when your body feels warm."],
    wu_b2: ["Stand tall with hands behind your head and a soft bend in the knees.", "Push your hips back and hinge until you feel the hamstrings load.", "Drive the hips forward to stand tall. Repeat for 10 smooth reps."],
    wu_b3: ["Start in a half-kneeling or tall stance.", "Reach one arm overhead and gently open the upper back to the side.", "Return to center and switch sides."],
    wu_b4: ["Lie on your back with knees bent and feet flat.", "Squeeze your glutes and lift your hips until your body is straight from knees to shoulders.", "Lower with control and repeat for 10 reps."],
    wu_c1: ["Walk briskly or pedal an easy bike for about 2 minutes.", "Let your heart rate rise gradually.", "Keep it conversational."],
    wu_c2: ["Step one foot back into a reverse lunge.", "Reach both arms overhead as you sink, keeping the front knee stacked.", "Stand and switch legs."],
    wu_c3: ["Stand facing a wall, forearms on the wall if you have one.", "Slide your arms upward, then back down, keeping ribs down.", "Or sweep your arms out and up in a wide arc."],
    wu_c4: ["Lie on your back with arms up and knees bent over hips.", "Lower the opposite arm and leg slowly while your low back stays gently pressed down.", "Return and switch sides."],
    wu_d1: ["Start at an easy pace for about 3 minutes.", "Let breathing settle into a steady rhythm.", "Only build pace once you feel loose."],
    wu_d2: ["Make slow circles with your ankles, then your hips.", "Add easy shoulder circles or arm sweeps.", "Keep every circle smooth and pain-free."],
    cd_a1: ["Place a forearm on a doorway or wall, elbow about shoulder height.", "Step through or turn away gently until you feel the chest open.", "Hold about 30 seconds, then switch sides."],
    cd_a2: ["Kneel on one knee with the other foot forward.", "Tuck your pelvis slightly and shift forward until the front of the back hip stretches.", "Hold about 30 seconds, then switch sides."],
    cd_a3: ["Sit or stand tall and relax your shoulders.", "Breathe in through your nose for 4 seconds.", "Breathe out slowly for 6 seconds, for about 60 seconds."],
    cd_b1: ["Sit with one leg long, or stand and hinge slightly.", "Reach toward the toes of the straight leg with a long spine.", "Hold about 30 seconds without bouncing, then switch sides."],
    cd_b2: ["Kneel and sit your hips back toward your heels.", "Reach your fingertips forward and let your chest sink.", "Breathe slowly and hold about 45 seconds."],
    cd_b3: ["Sit or stand tall and relax your shoulders.", "Inhale through your nose for 4 seconds.", "Exhale slowly for 6 seconds, for about 60 seconds."],
    cd_c1: ["Lie on your back and cross one ankle over the opposite knee.", "Draw the uncrossed thigh toward you until you feel the glute stretch.", "Hold about 30 seconds, then switch sides."],
    cd_c2: ["Bring one arm straight across your chest.", "Use the other arm to hug it gently closer, shoulders down.", "Hold about 30 seconds, then switch sides."],
    cd_c3: ["Sit or stand tall and relax your shoulders.", "Inhale through your nose for 4 seconds.", "Exhale slowly for 6 seconds, for about 60 seconds."],
    cd_d1: ["Walk easily for about 2 minutes.", "Let your heart rate come down gradually.", "Keep breathing slow and relaxed."],
    cd_d2: ["Stand facing a wall and step one foot back.", "Keep the back heel down and the back knee straight to stretch the calf.", "Then do the kneeling hip-flexor stretch. Hold about 30 seconds each side."]
  };
  function getPrepSteps(id, fallbackCue) {
    if (PREP_STEPS[id]) return PREP_STEPS[id].slice();
    return fallbackCue ? [fallbackCue] : [];
  }

  PT.DEMO_MEDIA = DEMO_MEDIA;
  PT.demoImageSrc = demoImageSrc;
  PT.motionVideoSrc = motionVideoSrc;
  PT.motionPosterSrc = motionPosterSrc;
  PT.getPrepSteps = getPrepSteps;
  PT.HOWTO_STEPS = HOWTO_STEPS;
  PT.getHowToSteps = getHowToSteps;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { DEMO_MEDIA: DEMO_MEDIA, demoImageSrc: demoImageSrc, HOWTO_STEPS: HOWTO_STEPS, getHowToSteps: getHowToSteps };
  }
})(typeof window !== "undefined" ? window : globalThis);
