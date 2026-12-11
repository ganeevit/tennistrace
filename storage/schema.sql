PRAGMA application_id = 1380601420;
-- next statement
PRAGMA user_version = 4;
-- next statement
PRAGMA foreign_keys = ON;
-- next statement
CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY,
    source TEXT NOT NULL,
    slot TEXT NOT NULL,
    started_at TEXT NOT NULL,
    duration_s INTEGER,
    stroke_count INTEGER,
    play_log BLOB,
    pop_json TEXT,
    annotation_json TEXT,
    CHECK ((source = 'play' AND play_log IS NOT NULL AND pop_json IS NULL) OR
           (source = 'pop' AND pop_json IS NOT NULL AND play_log IS NULL))
);
-- next statement
CREATE INDEX IF NOT EXISTS sessions_by_slot ON sessions(slot);
-- next statement
CREATE TABLE IF NOT EXISTS play_strokes (
    session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    ordinal INTEGER NOT NULL,
    elapsed_s INTEGER NOT NULL,
    stroke_code INTEGER NOT NULL,
    impact_zone INTEGER NOT NULL,
    spin_type INTEGER NOT NULL,
    spin_percent INTEGER NOT NULL,
    speed_percent INTEGER NOT NULL,
    speed_kmh INTEGER NOT NULL,
    pitch_raw INTEGER NOT NULL,
    roll_raw INTEGER NOT NULL,
    spin_rpm INTEGER NOT NULL,
    PRIMARY KEY (session_id, ordinal)
) WITHOUT ROWID;
-- next statement
CREATE TABLE IF NOT EXISTS sync_exclusions (
    identity TEXT PRIMARY KEY NOT NULL
) WITHOUT ROWID;
-- next statement
CREATE TABLE IF NOT EXISTS journal_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    revision INTEGER NOT NULL
);
-- next statement
INSERT OR IGNORE INTO journal_state(id, revision) VALUES (1, 0);
-- next statement
CREATE TABLE IF NOT EXISTS saved_sessions (id TEXT PRIMARY KEY NOT NULL, body BLOB NOT NULL);
-- next statement
CREATE TABLE IF NOT EXISTS transfer_info (id TEXT PRIMARY KEY NOT NULL, body BLOB NOT NULL);
-- next statement
CREATE TABLE IF NOT EXISTS deleted_sessions (id TEXT PRIMARY KEY NOT NULL);
-- next statement
CREATE TABLE IF NOT EXISTS completed_imports (name TEXT PRIMARY KEY NOT NULL);
-- next statement
CREATE TABLE IF NOT EXISTS trace_session_links (
    session_id INTEGER PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,
    journal_id TEXT NOT NULL REFERENCES saved_sessions(id) ON UPDATE CASCADE ON DELETE CASCADE,
    origin_key TEXT NOT NULL,
    UNIQUE (journal_id, origin_key)
);
-- next statement
CREATE TRIGGER IF NOT EXISTS trace_delete_core BEFORE DELETE ON saved_sessions
BEGIN
    DELETE FROM sessions WHERE id IN (SELECT session_id FROM trace_session_links WHERE journal_id = OLD.id);
END;
-- next statement
CREATE TRIGGER IF NOT EXISTS trace_revision_add AFTER INSERT ON saved_sessions
BEGIN
    UPDATE journal_state SET revision = revision + 1 WHERE id = 1;
END;
-- next statement
CREATE TRIGGER IF NOT EXISTS trace_revision_edit AFTER UPDATE ON saved_sessions
WHEN OLD.id IS NOT NEW.id OR OLD.body IS NOT NEW.body
BEGIN
    UPDATE journal_state SET revision = revision + 1 WHERE id = 1;
END;
-- next statement
CREATE TRIGGER IF NOT EXISTS trace_revision_remove AFTER DELETE ON saved_sessions
BEGIN
    UPDATE journal_state SET revision = revision + 1 WHERE id = 1;
END;
-- next statement
CREATE TRIGGER IF NOT EXISTS trace_mirror_legacy_mark AFTER INSERT ON deleted_sessions
WHEN NEW.id GLOB 'play:*' OR NEW.id GLOB 'pop/*'
BEGIN
    INSERT OR IGNORE INTO sync_exclusions(identity) VALUES (NEW.id);
END;
-- next statement
CREATE TRIGGER IF NOT EXISTS trace_clear_legacy_mark AFTER DELETE ON deleted_sessions
BEGIN
    DELETE FROM sync_exclusions WHERE identity = OLD.id;
END;
-- next statement
CREATE TRIGGER IF NOT EXISTS trace_import_legacy_mark AFTER INSERT ON sync_exclusions
BEGIN
    INSERT OR IGNORE INTO deleted_sessions(id) VALUES (NEW.identity);
END;
-- next statement
CREATE TRIGGER IF NOT EXISTS trace_clear_import_mark AFTER DELETE ON sync_exclusions
BEGIN
    DELETE FROM deleted_sessions WHERE id = OLD.identity;
END;
-- next statement
INSERT OR IGNORE INTO sync_exclusions(identity)
SELECT id FROM deleted_sessions WHERE id GLOB 'play:*' OR id GLOB 'pop/*';
-- next statement
INSERT OR IGNORE INTO deleted_sessions(id) SELECT identity FROM sync_exclusions;
