package main

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"sync"
	"time"
)

// LessonProgress stores a user's progress for a single lesson.
type LessonProgress struct {
	ModuleID      string `json:"moduleId"`
	LessonID      string `json:"lessonId"`
	Completed     bool   `json:"completed"`
	CompletedAt   string `json:"completedAt,omitempty"`
	LastVisitedAt string `json:"lastVisitedAt,omitempty"`
	LastStep      int    `json:"lastStep"`
	StepsExplored int    `json:"stepsExplored"`
}

// UserProgress represents the persisted learning state for the desktop app.
type UserProgress struct {
	PreferredLanguage string                    `json:"preferredLanguage"`
	LastModuleID      string                    `json:"lastModuleId,omitempty"`
	LastLessonID      string                    `json:"lastLessonId,omitempty"`
	Lessons           map[string]LessonProgress `json:"lessons"`
	UpdatedAt         string                    `json:"updatedAt,omitempty"`
}

// ProgressService persists and retrieves learning progress on disk.
type ProgressService struct {
	mu      sync.Mutex
	fileDir string
}

// NewProgressService creates a ProgressService storing data inside baseDir
// (or the OS user config directory when baseDir is empty).
func NewProgressService(baseDir string) *ProgressService {
	if baseDir == "" {
		if cfgDir, err := os.UserConfigDir(); err == nil && cfgDir != "" {
			baseDir = filepath.Join(cfgDir, "algo-play")
		} else {
			baseDir = filepath.Join(".", ".algo-play-data")
		}
	}
	return &ProgressService{fileDir: baseDir}
}

func (p *ProgressService) filePath() string {
	return filepath.Join(p.fileDir, "progress.json")
}

func defaultProgress() UserProgress {
	return UserProgress{
		PreferredLanguage: "go",
		Lessons:           map[string]LessonProgress{},
	}
}

func lessonKey(moduleID, lessonID string) string {
	return moduleID + "/" + lessonID
}

func isSupportedLanguage(lang string) bool {
	switch lang {
	case "go", "java", "csharp":
		return true
	default:
		return false
	}
}

func (p *ProgressService) loadLocked() (UserProgress, error) {
	path := p.filePath()
	data, err := os.ReadFile(path)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return defaultProgress(), nil
		}
		return defaultProgress(), err
	}

	var prog UserProgress
	if err := json.Unmarshal(data, &prog); err != nil {
		return defaultProgress(), err
	}
	if prog.Lessons == nil {
		prog.Lessons = map[string]LessonProgress{}
	}
	if !isSupportedLanguage(prog.PreferredLanguage) {
		prog.PreferredLanguage = "go"
	}
	return prog, nil
}

func (p *ProgressService) saveLocked(prog UserProgress) error {
	if err := os.MkdirAll(p.fileDir, 0o755); err != nil {
		return err
	}
	prog.UpdatedAt = time.Now().UTC().Format(time.RFC3339)
	encoded, err := json.MarshalIndent(prog, "", "  ")
	if err != nil {
		return err
	}
	tmpPath := p.filePath() + ".tmp"
	if err := os.WriteFile(tmpPath, encoded, 0o644); err != nil {
		return err
	}
	return os.Rename(tmpPath, p.filePath())
}

// GetProgress loads the saved user learning progress.
func (p *ProgressService) GetProgress() (UserProgress, error) {
	p.mu.Lock()
	defer p.mu.Unlock()
	return p.loadLocked()
}

// SetPreferredLanguage updates the user's preferred code language ("go", "java", or "csharp").
func (p *ProgressService) SetPreferredLanguage(lang string) (UserProgress, error) {
	p.mu.Lock()
	defer p.mu.Unlock()

	if !isSupportedLanguage(lang) {
		lang = "go"
	}
	prog, err := p.loadLocked()
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		prog = defaultProgress()
	}
	prog.PreferredLanguage = lang
	if err := p.saveLocked(prog); err != nil {
		return prog, err
	}
	return prog, nil
}

// RecordLessonVisit records the user's latest step and timestamp for a lesson.
func (p *ProgressService) RecordLessonVisit(moduleID, lessonID string, lastStep, stepsExplored int) (UserProgress, error) {
	p.mu.Lock()
	defer p.mu.Unlock()

	prog, err := p.loadLocked()
	if err != nil {
		prog = defaultProgress()
	}

	key := lessonKey(moduleID, lessonID)
	entry := prog.Lessons[key]
	entry.ModuleID = moduleID
	entry.LessonID = lessonID
	entry.LastVisitedAt = time.Now().UTC().Format(time.RFC3339)
	if lastStep >= 0 {
		entry.LastStep = lastStep
	}
	if stepsExplored > entry.StepsExplored {
		entry.StepsExplored = stepsExplored
	}

	prog.Lessons[key] = entry
	prog.LastModuleID = moduleID
	prog.LastLessonID = lessonID

	if err := p.saveLocked(prog); err != nil {
		return prog, err
	}
	return prog, nil
}

// SetLessonCompleted marks a lesson as completed or incomplete and saves it to disk.
func (p *ProgressService) SetLessonCompleted(moduleID, lessonID string, completed bool) (UserProgress, error) {
	p.mu.Lock()
	defer p.mu.Unlock()

	prog, err := p.loadLocked()
	if err != nil {
		prog = defaultProgress()
	}

	key := lessonKey(moduleID, lessonID)
	entry := prog.Lessons[key]
	entry.ModuleID = moduleID
	entry.LessonID = lessonID
	entry.Completed = completed
	now := time.Now().UTC().Format(time.RFC3339)
	entry.LastVisitedAt = now
	if completed {
		entry.CompletedAt = now
	} else {
		entry.CompletedAt = ""
	}

	prog.Lessons[key] = entry
	prog.LastModuleID = moduleID
	prog.LastLessonID = lessonID

	if err := p.saveLocked(prog); err != nil {
		return prog, err
	}
	return prog, nil
}

// ResetProgress clears all saved lesson progress while keeping language defaults.
func (p *ProgressService) ResetProgress() (UserProgress, error) {
	p.mu.Lock()
	defer p.mu.Unlock()

	prog := defaultProgress()
	if err := p.saveLocked(prog); err != nil {
		return prog, err
	}
	return prog, nil
}
