package main

import (
	"testing"
)

func TestProgressServiceLifecycle(t *testing.T) {
	dir := t.TempDir()
	svc := NewProgressService(dir)

	// Initial defaults
	prog, err := svc.GetProgress()
	if err != nil {
		t.Fatalf("GetProgress() unexpected error: %v", err)
	}
	if prog.PreferredLanguage != "go" {
		t.Fatalf("expected default language 'go', got %q", prog.PreferredLanguage)
	}
	if len(prog.Lessons) != 0 {
		t.Fatalf("expected empty lessons map, got %d", len(prog.Lessons))
	}

	// Set preferred language
	prog, err = svc.SetPreferredLanguage("csharp")
	if err != nil {
		t.Fatalf("SetPreferredLanguage() error: %v", err)
	}
	if prog.PreferredLanguage != "csharp" {
		t.Fatalf("expected csharp, got %q", prog.PreferredLanguage)
	}

	// Unsupported language falls back to go
	prog, err = svc.SetPreferredLanguage("invalid-lang")
	if err != nil {
		t.Fatalf("SetPreferredLanguage(invalid) error: %v", err)
	}
	if prog.PreferredLanguage != "go" {
		t.Fatalf("expected fallback to 'go', got %q", prog.PreferredLanguage)
	}

	// Theme and sound mute persistence
	prog, err = svc.SetTheme("light")
	if err != nil {
		t.Fatalf("SetTheme() error: %v", err)
	}
	if prog.Theme != "light" {
		t.Fatalf("expected light theme, got %q", prog.Theme)
	}
	prog, err = svc.SetSoundMuted(true)
	if err != nil {
		t.Fatalf("SetSoundMuted() error: %v", err)
	}
	if !prog.SoundMuted {
		t.Fatalf("expected SoundMuted true")
	}

	// Record visit & completion
	prog, err = svc.RecordLessonVisit("algorithms", "bubble-sort", 4, 5)
	if err != nil {
		t.Fatalf("RecordLessonVisit() error: %v", err)
	}
	if prog.LastModuleID != "algorithms" || prog.LastLessonID != "bubble-sort" {
		t.Fatalf("unexpected last visited: %s/%s", prog.LastModuleID, prog.LastLessonID)
	}
	if prog.Lessons["algorithms/bubble-sort"].StepsExplored != 5 {
		t.Fatalf("expected 5 steps explored, got %d", prog.Lessons["algorithms/bubble-sort"].StepsExplored)
	}

	prog, err = svc.SetLessonCompleted("algorithms", "bubble-sort", true)
	if err != nil {
		t.Fatalf("SetLessonCompleted() error: %v", err)
	}
	if !prog.Lessons["algorithms/bubble-sort"].Completed {
		t.Fatalf("expected lesson to be marked completed")
	}

	// Reload from disk using a fresh instance
	reloadedSvc := NewProgressService(dir)
	reloaded, err := reloadedSvc.GetProgress()
	if err != nil {
		t.Fatalf("reloaded GetProgress() error: %v", err)
	}
	if !reloaded.Lessons["algorithms/bubble-sort"].Completed {
		t.Fatalf("expected persisted completion on reload")
	}

	// Reset
	resetProg, err := reloadedSvc.ResetProgress()
	if err != nil {
		t.Fatalf("ResetProgress() error: %v", err)
	}
	if len(resetProg.Lessons) != 0 {
		t.Fatalf("expected 0 lessons after reset, got %d", len(resetProg.Lessons))
	}
}
