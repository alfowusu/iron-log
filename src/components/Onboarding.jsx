// Personal Trainer — Clean 4-Step Coach Intake & Plan Reveal
(function (root) {
  var PT = root.PT = root.PT || {};

  var GOAL_OPTIONS = [
    { id: "fat_loss",    label: "Lose Fat",          sub: "Keep muscle while trimming waist & boosting daily burn" },
    { id: "strength",    label: "Build Strength",    sub: "Progressive compound lifts with clear weight targets" },
    { id: "muscle",      label: "Build Muscle",      sub: "Balanced full-body volume across all major patterns" },
    { id: "endurance",   label: "Endurance & Stamina", sub: "Structured conditioning paired with strength" },
    { id: "consistency", label: "Rebuild Consistency", sub: "Flexible weekly rhythm that adapts to busy weeks" }
  ];

  var EXP_OPTIONS = [
    { id: "beginner",     label: "Beginner",             sub: "New to structured lifting; conservative starting loads" },
    { id: "returning",    label: "Returning After Break", sub: "Trained before, rebuilding momentum safely" },
    { id: "intermediate", label: "Consistent Lifter",    sub: "Comfortable with core lifts and progressive overload" }
  ];

  function Onboarding(props) {
    var Icons = PT.Icons;
    var JOINTS = PT.JOINTS;
    var stepState = React.useState(0);
    var step = stepState[0], setStep = stepState[1];

    var init = props.initialProfile || {};
    var goalsState = React.useState(init.goals && init.goals.length ? init.goals.slice() : ["fat_loss", "strength", "endurance", "consistency"]);
    var goals = goalsState[0], setGoals = goalsState[1];

    var targetState = React.useState(init.weeklyTarget || 3);
    var weeklyTarget = targetState[0], setWeeklyTarget = targetState[1];

    var locState = React.useState(init.defaultLocation || "gym");
    var defaultLocation = locState[0], setDefaultLocation = locState[1];

    var expState = React.useState(init.experience || "returning");
    var experience = expState[0], setExperience = expState[1];

    var achesState = React.useState([]);
    var aches = achesState[0], setAches = achesState[1];

    function toggleGoal(id) {
      setGoals(function (prev) {
        if (prev.indexOf(id) >= 0) return prev.length > 1 ? prev.filter(function (x) { return x !== id; }) : prev;
        return prev.concat([id]);
      });
    }

    function toggleAche(jointId) {
      setAches(function (prev) {
        return prev.indexOf(jointId) >= 0 ? prev.filter(function (x) { return x !== jointId; }) : prev.concat([jointId]);
      });
    }

    function finish() {
      props.onComplete({
        goals: goals,
        weeklyTarget: weeklyTarget,
        defaultLocation: defaultLocation,
        experience: experience,
        aches: aches
      });
    }

    return (
      <div className="app-shell">
        <div className="screen-scroll" style={{ paddingBottom: "32px", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "100dvh" }}>
          <div className="stack-lg">
            {/* Header & Step Progress */}
            <div className="stack-sm">
              <div className="row-between">
                <span className="eyebrow">Personal Trainer · Intake</span>
                {props.onCancel && (
                  <button type="button" className="btn-ghost" data-testid="onboarding-cancel-btn" style={{ fontSize: "13px" }} onClick={props.onCancel}>Cancel</button>
                )}
                <span className="body-xs tabular">Step {step + 1} of 4</span>
              </div>
              <div className="prog-track">
                <div className="prog-fill" style={{ width: ((step + 1) * 25) + "%" }} />
              </div>
            </div>

            {step === 0 && (
              <div className="stack-md">
                <div className="stack-sm">
                  <h1 className="h1">Let's build your coaching plan.</h1>
                  <p className="body-sm" style={{ margin: 0 }}>
                    Select every goal you care about. Your program balances strength-preserving lifting with conditioning instead of forcing you to pick just one.
                  </p>
                </div>
                <div className="stack-sm">
                  {GOAL_OPTIONS.map(function (g) {
                    var on = goals.indexOf(g.id) >= 0;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={function () { toggleGoal(g.id); }}
                        className="card"
                        style={{
                          textAlign: "left",
                          padding: "14px 16px",
                          borderColor: on ? "var(--accent-border)" : "var(--border)",
                          background: on ? "var(--accent-soft)" : "var(--surface)"
                        }}
                      >
                        <div className="row-between">
                          <div>
                            <div style={{ fontSize: "16px", fontWeight: 600, color: "var(--text)" }}>{g.label}</div>
                            <div className="body-xs" style={{ marginTop: "2px", color: on ? "var(--text-2)" : "var(--text-3)" }}>{g.sub}</div>
                          </div>
                          <div style={{
                            width: "24px", height: "24px", borderRadius: "99px",
                            background: on ? "var(--accent)" : "var(--surface-3)",
                            color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                          }}>
                            {on && <Icons.Check size={14} />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="stack-md">
                <div className="stack-sm">
                  <h1 className="h1">Your weekly rhythm.</h1>
                  <p className="body-sm" style={{ margin: 0 }}>
                    Block weeks advance based on completed sessions—so busy weeks never skip a workout or rush your progression.
                  </p>
                </div>

                <div className="card stack-sm">
                  <div className="eyebrow">Target Days Per Week</div>
                  <div className="segmented" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                    {[2, 3, 4].map(function (n) {
                      return (
                        <button
                          key={n}
                          type="button"
                          className={"seg-btn" + (weeklyTarget === n ? " active-accent" : "")}
                          onClick={function () { setWeeklyTarget(n); }}
                        >
                          {n} days / wk
                        </button>
                      );
                    })}
                  </div>
                  <div className="body-xs">
                    {weeklyTarget === 3
                      ? "Recommended: 3 full-body days (A, B, C) + optional Day D Conditioning when you want a 4th day."
                      : weeklyTarget === 2
                        ? "Great momentum builder: 2 solid full-body sessions/week, scaling up when ready."
                        : "3 full-body strength sessions + 1 dedicated Conditioning & Endurance day every week."}
                  </div>
                </div>

                <div className="card stack-sm">
                  <div className="eyebrow">Default Training Space</div>
                  <div className="segmented" style={{ gridTemplateColumns: "1fr 1fr" }}>
                    <button
                      type="button"
                      className={"seg-btn" + (defaultLocation === "gym" ? " active-accent" : "")}
                      onClick={function () { setDefaultLocation("gym"); }}
                    >
                      <Icons.Dumbbell size={17} /> Gym
                    </button>
                    <button
                      type="button"
                      className={"seg-btn" + (defaultLocation === "home" ? " active-accent" : "")}
                      onClick={function () { setDefaultLocation("home"); }}
                    >
                      <Icons.Home size={17} /> Home
                    </button>
                  </div>
                  <div className="body-xs">
                    You can switch between Gym and No-Equipment Home on any day with one tap—both share your progression.
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="stack-md">
                <div className="stack-sm">
                  <h1 className="h1">Starting point &amp; joint check.</h1>
                  <p className="body-sm" style={{ margin: 0 }}>
                    First sessions calibrate weights calmly from your real performance. Flag any current aches so we auto-select joint-friendly moves.
                  </p>
                </div>

                <div className="stack-sm">
                  {EXP_OPTIONS.map(function (e) {
                    var on = experience === e.id;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        onClick={function () { setExperience(e.id); }}
                        className="card"
                        style={{
                          textAlign: "left", padding: "14px 16px",
                          borderColor: on ? "var(--accent-border)" : "var(--border)",
                          background: on ? "var(--accent-soft)" : "var(--surface)"
                        }}
                      >
                        <div style={{ fontSize: "16px", fontWeight: 600 }}>{e.label}</div>
                        <div className="body-xs" style={{ marginTop: "2px" }}>{e.sub}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="card stack-sm">
                  <div className="eyebrow">Any current aches or sensitive joints? (Optional)</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {JOINTS.map(function (j) {
                      var on = aches.indexOf(j.id) >= 0;
                      return (
                        <button
                          key={j.id}
                          type="button"
                          onClick={function () { toggleAche(j.id); }}
                          style={{
                            minHeight: "40px", padding: "8px 14px", borderRadius: "99px",
                            fontSize: "14px", fontWeight: 600,
                            background: on ? "var(--amber-soft)" : "var(--surface-2)",
                            border: "1px solid " + (on ? "rgba(245,158,11,0.45)" : "var(--border-strong)"),
                            color: on ? "var(--amber)" : "var(--text-2)"
                          }}
                        >
                          {j.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="stack-md">
                <div className="stack-sm">
                  <span className="badge badge-accent" style={{ alignSelf: "flex-start" }}>Block 1 Ready</span>
                  <h1 className="h1">Your 6-Week Personal Trainer Plan</h1>
                  <p className="body-sm" style={{ margin: 0 }}>
                    No guesswork, no random workouts. Each week follows your Full Body A / B / C structure, with Week 6 built in as a lighter recovery week.
                  </p>
                </div>

                <div className="card-accent stack-sm">
                  <div className="row-between">
                    <span className="h3">Weekly Structure</span>
                    <span className="badge">{weeklyTarget} days / week</span>
                  </div>
                  <div className="divider" />
                  <div className="stack-sm">
                    <div className="row-between">
                      <span style={{ fontWeight: 600 }}>Day A · Strength</span>
                      <span className="body-xs">Squat, Push, Row, Core</span>
                    </div>
                    <div className="row-between">
                      <span style={{ fontWeight: 600 }}>Day B · Athletic &amp; Pull</span>
                      <span className="body-xs">Hinge, Pull, Press, Cardio</span>
                    </div>
                    <div className="row-between">
                      <span style={{ fontWeight: 600 }}>Day C · Muscle &amp; Balance</span>
                      <span className="body-xs">Single-Leg, Incline, Row, Core</span>
                    </div>
                    <div className="row-between">
                      <span style={{ fontWeight: 600, color: "var(--text-2)" }}>Day D · Optional Conditioning</span>
                      <span className="body-xs">Zone 2 Cardio &amp; Carry</span>
                    </div>
                  </div>
                </div>

                <div className="coach-note">
                  Week 1 starts with calm calibration: leave ~3–4 reps in the tank so we lock in accurate starting weights and build momentum right away.
                </div>
              </div>
            )}
          </div>

          <div className="row gap-12" style={{ marginTop: "24px" }}>
            {step > 0 && (
              <button type="button" className="btn-secondary" style={{ width: "36%" }} onClick={function () { setStep(step - 1); }}>
                Back
              </button>
            )}
            {step < 3 ? (
              <button type="button" className="btn-primary" onClick={function () { setStep(step + 1); }}>
                Continue <Icons.ChevronRight size={18} />
              </button>
            ) : (
              <button type="button" className="btn-primary" onClick={finish}>
                Start My Plan <Icons.Play size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  PT.Onboarding = Onboarding;
})(typeof window !== "undefined" ? window : globalThis);
