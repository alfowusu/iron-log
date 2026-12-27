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

    var detailExTuple = React.useState(null); // { id, initialTab }
    var detailEx = detailExTuple[0], setDetailEx = detailExTuple[1];

    var rerunTuple = React.useState(false);
    var rerunSetup = rerunTuple[0], setRerunSetup = rerunTuple[1];

    var browseLibTuple = React.useState(false);
    var browseLibOpen = browseLibTuple[0], setBrowseLibOpen = browseLibTuple[1];

    // Sync Light Athletic (default) vs Dark theme to <html> and iOS status bar color
    var theme = (state.profile && state.profile.theme) || "light";
    React.useEffect(function () {
      document.documentElement.setAttribute("data-theme", theme);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", theme === "dark" ? "#090C12" : "#F4F6FA");
    }, [theme]);

    // Cloud sync: start Firebase auth listener, and refresh UI when another device's data arrives.
    React.useEffect(function () {
      if (!PT.cloudSync) return;
      PT.cloudSync.onRemoteState(function (next) {
        if (next && next.version === 2) setState(next);
      });
      PT.cloudSync.init();
    }, []);

    function updateState(updater) {
      setState(function (prev) {
        var next = typeof updater === "function" ? updater(prev) : updater;
        PT.saveState(next);
        return next;
      });
    }

    function handleOnboardingComplete(intake) {
      setRerunSetup(false);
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

    function handleSaveExerciseNote(exerciseId, text) {
      updateState(function (prev) { return PT.saveExerciseNote(prev, exerciseId, text); });
    }

    function handleCreateCustomExercise(input) {
      var created = null;
      updateState(function (prev) {
        var res = PT.addCustomExercise(prev, input);
        created = res.exercise;
        return res.state;
      });
      return created;
    }

    function handleKeepOriginalExercise(origExId) {
      updateState(function (prev) { return PT.keepOriginalExercise(prev, origExId); });
    }

    function handleDismissReintro(origExId) {
      updateState(function (prev) { return PT.dismissReintroduction(prev, origExId); });
    }

    function handleDismissExposure(exId) {
      updateState(function (prev) { return PT.dismissExposureHint(prev, exId); });
    }

    function handleStartQuickRoutine(routineId) {
      var p = PT.buildQuickRoutinePlan(state, routineId);
      PT.clearActiveWorkout();
      setSavedWorkout(null);
      setResumeSnap(null);
      setActivePlan(p);
    }

    function openExerciseDetail(exerciseId, initialTab) {
      setDetailEx({ id: exerciseId, initialTab: initialTab || "summary" });
    }

    function handleStartNewBlock() {
      updateState(function (prev) {
        var next = JSON.parse(JSON.stringify(prev));
        var num = ((next.block && next.block.number) || 1) + 1;
        var today = PT.localISO();
        next.block = {
          number: num,
          week: 1,
          sessionsInWeek: 0,
          nextDayKey: "A",
          startedAt: today,
          restartMarker: { number: num, startedAt: today, priorIds: (next.workouts || []).map(function (w) { return w.id; }) }
        };
        return next;
      });
    }

    function handleDeleteWorkout(workoutId) {
      updateState(function (prev) { return PT.deleteWorkout(prev, workoutId); });
    }

    function handleRestartBlock() {
      updateState(function (prev) { return PT.restartBlock(prev); });
    }

    function handleClearAllData() {
      PT.clearActiveWorkout();
      setSavedWorkout(null);
      setResumeSnap(null);
      setActivePlan(null);
      setRerunSetup(false);
      setOverrideDayKey(null);
      var fresh = PT.createDefaultState();
      updateState(fresh);
      setLocation(fresh.profile.defaultLocation || "gym");
      setTab("today");
    }

    function freshItemsFromPlan(plan) {
      return plan.exercises.map(function (item) {
        return Object.assign({}, item, {
          loggedSets: [],
          nextWeight: item.targetWeight,
          nextReps: item.targetReps,
          coachFeedback: null,
          warmupDone: false
        });
      });
    }

    function handleRestartSavedWorkout(snap) {
      if (!snap || !snap.plan) return;
      var reset = {
        plan: snap.plan,
        phase: "warmup",
        wuDone: {},
        cdDone: {},
        items: freshItemsFromPlan(snap.plan),
        exIdx: 0,
        startTs: Date.now(),
        savedAt: Date.now()
      };
      PT.saveActiveWorkout(reset);
      setResumeSnap(reset);
      setActivePlan(snap.plan);
    }

    if (!state.onboarded || rerunSetup) {
      return (
        <PT.Onboarding
          initialProfile={state.onboarded ? state.profile : null}
          onCancel={state.onboarded ? function () { setRerunSetup(false); } : null}
          onComplete={handleOnboardingComplete}
        />
      );
    }

    if (activePlan) {
      return (
        <React.Fragment>
          <PT.ActiveWorkout
            plan={activePlan}
            resumeSnapshot={resumeSnap}
            state={state}
            soundEnabled={!(state.profile && state.profile.soundEnabled === false)}
            onToggleSound={function () { handleUpdateProfile({ soundEnabled: state.profile && state.profile.soundEnabled === false }); }}
            onInspectExercise={openExerciseDetail}
            onCreateCustomExercise={handleCreateCustomExercise}
            onCancel={function () {
              setActivePlan(null);
              setResumeSnap(null);
              setSavedWorkout(PT.loadActiveWorkout());
            }}
            onDiscard={function () {
              PT.clearActiveWorkout();
              setActivePlan(null);
              setResumeSnap(null);
              setSavedWorkout(null);
              setTab("today");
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
          {detailEx && (
            <PT.ExerciseDetailModal
              state={state}
              exerciseId={detailEx.id}
              initialTab={detailEx.initialTab}
              onSaveNote={handleSaveExerciseNote}
              onClose={function () { setDetailEx(null); }}
            />
          )}
        </React.Fragment>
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
            onRestartSavedWorkout={handleRestartSavedWorkout}
            onDeleteWorkout={handleDeleteWorkout}
            onStartWorkout={function (plan) { PT.clearActiveWorkout(); setSavedWorkout(null); setResumeSnap(null); setActivePlan(plan); }}
            onLogCardio={handleLogCardio}
            onInspectExercise={openExerciseDetail}
            onKeepOriginalExercise={handleKeepOriginalExercise}
            onDismissReintro={handleDismissReintro}
            onDismissExposure={handleDismissExposure}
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
            onInspectExercise={openExerciseDetail}
            onOpenLibrary={function () { setBrowseLibOpen(true); }}
            onStartQuickRoutine={handleStartQuickRoutine}
          />
        )}

        {tab === "progress" && (
          <PT.ProgressTab
            state={state}
            onLogBodyMetric={handleLogBodyMetric}
            onDeleteWorkout={handleDeleteWorkout}
          />
        )}

        {tab === "coach" && (
          <PT.CoachTab
            state={state}
            onUpdateProfile={handleUpdateProfile}
            onClearPainFlag={handleClearPainFlag}
            onImportState={function (imported) { updateState(imported); }}
            onQuickReadinessLow={function () { setReadiness("low_energy"); }}
            onInspectExercise={openExerciseDetail}
            onKeepOriginalExercise={handleKeepOriginalExercise}
            onDismissReintro={handleDismissReintro}
            onDismissExposure={handleDismissExposure}
            onRestartBlock={handleRestartBlock}
            onRerunSetup={function () { setRerunSetup(true); }}
            onClearAllData={handleClearAllData}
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

        {browseLibOpen && (
          <PT.ExerciseLibraryModal
            state={state}
            mode="browse"
            title="Exercise Library"
            onInspect={function (id) { openExerciseDetail(id, "summary"); }}
            onCreateCustom={handleCreateCustomExercise}
            onClose={function () { setBrowseLibOpen(false); }}
          />
        )}

        {detailEx && (
          <PT.ExerciseDetailModal
            state={state}
            exerciseId={detailEx.id}
            initialTab={detailEx.initialTab}
            onSaveNote={handleSaveExerciseNote}
            onClose={function () { setDetailEx(null); }}
          />
        )}
      </div>
    );
  }

  ReactDOM.createRoot(document.getElementById("root")).render(<App />);
})(typeof window !== "undefined" ? window : globalThis);
