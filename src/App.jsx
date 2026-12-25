// Personal Trainer — Main Application Shell (Light Athletic Default + Dark Mode Toggle)
(function (root) {
  var PT = root.PT = root.PT || {};

  function App() {
    var Icons = PT.Icons;
    var stateTuple = React.useState(function () { return PT.loadState(); });
    var state = stateTuple[0], setState = stateTuple[1];

    var tabTuple = React.useState("today");
    var tab = tabTuple[0], setTab = tabTuple[1];

    var locTuple = React.useState(function () { return (state.profile && state.profile.defaultLocation) || "gym"; });
    var location = locTuple[0], setLocation = locTuple[1];

    var readyTuple = React.useState("normal");
    var readiness = readyTuple[0], setReadiness = readyTuple[1];

    var dayTuple = React.useState(null);
    var overrideDayKey = dayTuple[0], setOverrideDayKey = dayTuple[1];

    var coachAdjTuple = React.useState({ note: "", noJumping: false, skipAbs: false, noFloor: false, gentle: false, focus: "planned" });
    var coachAdjust = coachAdjTuple[0], setCoachAdjust = coachAdjTuple[1];

    var activePlanTuple = React.useState(null);
    var activePlan = activePlanTuple[0], setActivePlan = activePlanTuple[1];

    var resumeSnapTuple = React.useState(null);
    var resumeSnap = resumeSnapTuple[0], setResumeSnap = resumeSnapTuple[1];

    var savedWktTuple = React.useState(function () { return PT.loadActiveWorkout(); });
    var savedWorkout = savedWktTuple[0], setSavedWorkout = savedWktTuple[1];

    // Sync Light Athletic (default) vs Dark theme to <html> and iOS status bar color
    var theme = (state.profile && state.profile.theme) || "light";
    React.useEffect(function () {
      document.documentElement.setAttribute("data-theme", theme);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", theme === "dark" ? "#090C12" : "#F4F6FA");
    }, [theme]);

    function updateState(updater) {
      setState(function (prev) {
        var next = typeof updater === "function" ? updater(prev) : updater;
        PT.saveState(next);
        return next;
      });
    }

    function handleOnboardingComplete(intake) {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        next.onboarded = true;
        next.profile.goals = intake.goals;
        next.profile.weeklyTarget = intake.weeklyTarget;
        next.profile.defaultLocation = intake.defaultLocation;
        next.profile.experience = intake.experience;
        next.profile.theme = next.profile.theme || "light";
        if (intake.aches && intake.aches.length) {
          intake.aches.forEach(function (j) {
            next.painFlags.push({
              id: "pf_onb_" + j + "_" + Date.now(),
              joint: j,
              severity: "mild",
              note: "Flagged during initial intake",
              createdAt: PT.localISO(),
              active: true
            });
          });
        }
        return next;
      });
      setLocation(intake.defaultLocation || "gym");
    }

    function handleCompleteWorkout(sessionResult) {
      var outcome = PT.completeWorkout(state, sessionResult);
      updateState(outcome.state);
      setOverrideDayKey(null);
      setReadiness("normal");
      return outcome;
    }

    function handleRecordSwap(loc, dayKey, slotIdx, newExId) {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        next.exerciseSwaps = next.exerciseSwaps || {};
        next.exerciseSwaps[loc + ":" + dayKey + ":" + slotIdx] = newExId;
        return next;
      });
    }

    function handleFlagPain(flag) {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        next.painFlags = [flag].concat(next.painFlags || []);
        return next;
      });
    }

    function handleClearPainFlag(id) {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        next.painFlags = (next.painFlags || []).map(function (f) {
          return f.id === id ? Object.assign({}, f, { active: false }) : f;
        });
        return next;
      });
    }

    function handleLogCardio(entry) {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        next.cardio = (next.cardio || []).concat([entry]);
        return next;
      });
    }

    function handleLogBodyMetric(entry) {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        var list = (next.bodyMetrics || []).filter(function (b) { return b.date !== entry.date; });
        list.push(entry);
        list.sort(function (a, b) { return a.date.localeCompare(b.date); });
        next.bodyMetrics = list;
        return next;
      });
    }

    function handleUpdateProfile(patch) {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        next.profile = Object.assign({}, next.profile, patch);
        return next;
      });
      if (patch.defaultLocation) setLocation(patch.defaultLocation);
    }

    function handleStartNewBlock() {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        next.block = {
          number: ((next.block && next.block.number) || 1) + 1,
          week: 1,
          sessionsInWeek: 0,
          nextDayKey: "A",
          startedAt: PT.localISO()
        };
        return next;
      });
    }

    if (!state.onboarded) {
      return <PT.Onboarding onComplete={handleOnboardingComplete} />;
    }

    if (activePlan) {
      return (
        <PT.ActiveWorkout
          plan={activePlan}
          resumeSnapshot={resumeSnap}
          state={state}
          soundEnabled={!(state.profile && state.profile.soundEnabled === false)}
          onToggleSound={function () { handleUpdateProfile({ soundEnabled: state.profile && state.profile.soundEnabled === false }); }}
          onCancel={function () {
            setActivePlan(null);
            setResumeSnap(null);
            setSavedWorkout(PT.loadActiveWorkout());
          }}
          onRecordSwap={handleRecordSwap}
          onFlagPain={handleFlagPain}
          onComplete={handleCompleteWorkout}
          onDone={function () {
            PT.clearActiveWorkout();
            setSavedWorkout(null);
            setResumeSnap(null);
            setActivePlan(null);
            setTab("today");
          }}
        />
      );
    }

    var TABS = [
      { id: "today",    label: "Today",    Icon: Icons.Today },
      { id: "plan",     label: "Plan",     Icon: Icons.Plan },
      { id: "progress", label: "Progress", Icon: Icons.Progress },
      { id: "coach",    label: "Coach",    Icon: Icons.Coach }
    ];

    return (
      <div className="app-shell">
        {tab === "today" && (
          <PT.TodayTab
            state={state}
            location={location}
            readiness={readiness}
            overrideDayKey={overrideDayKey}
            coachAdjust={coachAdjust}
            onChangeCoachAdjust={setCoachAdjust}
            onChangeLocation={setLocation}
            onChangeReadiness={setReadiness}
            onOverrideDay={setOverrideDayKey}
            onUpdateTarget={function (t) { handleUpdateProfile({ weeklyTarget: t }); }}
            savedWorkout={savedWorkout}
            onResumeWorkout={function (snap) { setResumeSnap(snap); setActivePlan(snap.plan); }}
            onDiscardSavedWorkout={function () { PT.clearActiveWorkout(); setSavedWorkout(null); }}
            onStartWorkout={function (plan) { PT.clearActiveWorkout(); setSavedWorkout(null); setResumeSnap(null); setActivePlan(plan); }}
            onLogCardio={handleLogCardio}
          />
        )}

        {tab === "plan" && (
          <PT.PlanTab
            state={state}
            location={location}
            onStartDay={function (dayKey, loc) {
              setLocation(loc);
              var p = PT.buildSessionPlan(state, { dayKey: dayKey, location: loc, readiness: "normal" });
              setActivePlan(p);
            }}
            onStartNewBlock={handleStartNewBlock}
          />
        )}

        {tab === "progress" && (
          <PT.ProgressTab
            state={state}
            onLogBodyMetric={handleLogBodyMetric}
          />
        )}

        {tab === "coach" && (
          <PT.CoachTab
            state={state}
            onUpdateProfile={handleUpdateProfile}
            onClearPainFlag={handleClearPainFlag}
            onImportState={function (imported) { updateState(imported); }}
            onQuickReadinessLow={function () { setReadiness("low_energy"); }}
          />
        )}

        <nav className="tab-bar" aria-label="Primary Navigation">
          {TABS.map(function (t) {
            var active = tab === t.id;
            var TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={"tab-" + t.id}
                className={"tab-item" + (active ? " active" : "")}
                onClick={function () { setTab(t.id); }}
              >
                <TabIcon size={21} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  ReactDOM.createRoot(document.getElementById("root")).render(<App />);
})(typeof window !== "undefined" ? window : globalThis);
