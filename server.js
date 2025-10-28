// Server for دوري الشهداء - Martyrs League
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Initialize database
const db = new sqlite3.Database('football_league.db');

// Create tables
db.serialize(() => {
    // Teams table
    db.run(`CREATE TABLE IF NOT EXISTS teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        group_name TEXT NOT NULL,
        icon TEXT,
        points INTEGER DEFAULT 0,
        wins INTEGER DEFAULT 0,
        draws INTEGER DEFAULT 0,
        losses INTEGER DEFAULT 0
    )`);

    // Matches table
    db.run(`CREATE TABLE IF NOT EXISTS matches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team1_id INTEGER NOT NULL,
        team2_id INTEGER NOT NULL,
        team1_score INTEGER,
        team2_score INTEGER,
        match_date TEXT NOT NULL,
        round_number INTEGER NOT NULL,
        group_name TEXT,
        status TEXT DEFAULT 'upcoming',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (team1_id) REFERENCES teams(id),
        FOREIGN KEY (team2_id) REFERENCES teams(id)
    )`);

    // Predictions table
    db.run(`CREATE TABLE IF NOT EXISTS predictions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id INTEGER NOT NULL,
        user_name TEXT,
        predicted_team1_score INTEGER,
        predicted_team2_score INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (match_id) REFERENCES matches(id)
    )`);

    // Results history (for finished matches)
    db.run(`CREATE TABLE IF NOT EXISTS match_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id INTEGER NOT NULL,
        team1_score INTEGER NOT NULL,
        team2_score INTEGER NOT NULL,
        result_date TEXT,
        FOREIGN KEY (match_id) REFERENCES matches(id)
    )`);

    // Match videos table
    db.run(`CREATE TABLE IF NOT EXISTS match_videos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id INTEGER NOT NULL,
        title TEXT,
        video_url TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (match_id) REFERENCES matches(id)
    )`);
});

// Helper function to get teams
function getTeams(callback) {
    db.all('SELECT * FROM teams ORDER BY points DESC, name ASC', (err, rows) => {
        if (err) {
            console.error('Error fetching teams:', err);
            callback(err, null);
        } else {
            callback(null, rows);
        }
    });
}

// API Routes

// Get all teams
app.get('/api/teams', (req, res) => {
    getTeams((err, teams) => {
        if (err) {
            res.status(500).json({ error: 'Failed to fetch teams' });
        } else {
            res.json(teams);
        }
    });
});

// Get all matches
app.get('/api/matches', (req, res) => {
    const query = `
        SELECT m.*, 
               t1.name as team1_name, t1.icon as team1_icon,
               t2.name as team2_name, t2.icon as team2_icon
        FROM matches m
        JOIN teams t1 ON m.team1_id = t1.id
        JOIN teams t2 ON m.team2_id = t2.id
        ORDER BY m.match_date, m.round_number
    `;
    
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: 'Failed to fetch matches' });
        } else {
            res.json(rows);
        }
    });
});

// Videos: list by match or all
app.get('/api/videos', (req, res) => {
    const { match_id } = req.query;
    const sql = match_id ? 
        'SELECT * FROM match_videos WHERE match_id = ? ORDER BY created_at DESC' :
        'SELECT * FROM match_videos ORDER BY created_at DESC';
    const params = match_id ? [match_id] : [];
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch videos' });
        res.json(rows);
    });
});

// Videos: add
app.post('/api/videos', (req, res) => {
    const { match_id, title, video_url } = req.body;
    if (!match_id || !video_url) return res.status(400).json({ error: 'Missing required fields' });
    db.run(
        'INSERT INTO match_videos (match_id, title, video_url) VALUES (?, ?, ?)',
        [match_id, title || null, video_url],
        function(err) {
            if (err) return res.status(500).json({ error: 'Failed to add video' });
            res.json({ success: true, video_id: this.lastID, message: 'تم إضافة الفيديو' });
        }
    );
});

// Videos: delete
app.delete('/api/videos/:id', (req, res) => {
    db.run('DELETE FROM match_videos WHERE id = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to delete video' });
        res.json({ success: true, message: 'تم حذف الفيديو' });
    });
});

// Update knockout match teams
app.put('/api/knockout/:id', (req, res) => {
    const matchId = req.params.id;
    const { team1_id, team2_id, team1_name, team2_name, status, team1_score, team2_score, match_date } = req.body;
    
    // If team names are provided, get their IDs
    if (team1_name && team2_name) {
        const getTeamIdQuery = 'SELECT id FROM teams WHERE name = ?';
        db.get(getTeamIdQuery, [team1_name], (err1, team1) => {
            if (err1) {
                return res.status(500).json({ error: 'Failed to find team1' });
            }
            if (!team1) {
                return res.status(400).json({ error: 'Team1 not found' });
            }
            
            db.get(getTeamIdQuery, [team2_name], (err2, team2) => {
                if (err2) {
                    return res.status(500).json({ error: 'Failed to find team2' });
                }
                if (!team2) {
                    return res.status(400).json({ error: 'Team2 not found' });
                }
                
                // Update match with team IDs and other fields
                const updateQuery = `
                    UPDATE matches 
                    SET team1_id = ?, team2_id = ?, status = ?, team1_score = ?, team2_score = ?, match_date = ?
                    WHERE id = ?
                `;
                db.run(updateQuery, [team1.id, team2.id, status, team1_score, team2_score, match_date, matchId], function(err) {
                    if (err) {
                        console.error('Error updating knockout match:', err);
                        res.status(500).json({ error: 'Failed to update match', details: err.message });
                    } else {
                        res.json({ 
                            success: true,
                            message: 'تم تحديث المباراة بنجاح',
                            team1_id: team1.id,
                            team2_id: team2.id
                        });
                    }
                });
            });
        });
    } else if (team1_id && team2_id) {
        // Direct team IDs provided
        const updateQuery = `
            UPDATE matches 
            SET team1_id = ?, team2_id = ?, status = ?, team1_score = ?, team2_score = ?, match_date = ?
            WHERE id = ?
        `;
        db.run(updateQuery, [team1_id, team2_id, status, team1_score, team2_score, match_date, matchId], function(err) {
            if (err) {
                console.error('Error updating knockout match:', err);
                res.status(500).json({ error: 'Failed to update match', details: err.message });
            } else {
                res.json({ 
                    success: true,
                    message: 'تم تحديث المباراة بنجاح'
                });
            }
        });
    } else {
        res.status(400).json({ error: 'Either team names or team IDs are required' });
    }
});

// Get knockout matches
app.get('/api/knockout', (req, res) => {
    const query = `
        SELECT m.*, 
               t1.name as team1_name, t1.icon as team1_icon,
               t2.name as team2_name, t2.icon as team2_icon
        FROM matches m
        LEFT JOIN teams t1 ON m.team1_id = t1.id
        LEFT JOIN teams t2 ON m.team2_id = t2.id
        WHERE m.round_number >= 6
        ORDER BY m.round_number, m.match_date
    `;
    
    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: 'Failed to fetch knockout matches' });
        } else {
            res.json(rows);
        }
    });
});

// Get predictions for a match
app.get('/api/predictions/:matchId', (req, res) => {
    const matchId = req.params.matchId;
    const query = `
        SELECT p.*, m.team1_id, m.team2_id
        FROM predictions p
        JOIN matches m ON p.match_id = m.id
        WHERE p.match_id = ?
        ORDER BY p.created_at DESC
    `;
    
    db.all(query, [matchId], (err, rows) => {
        if (err) {
            res.status(500).json({ error: 'Failed to fetch predictions' });
        } else {
            res.json(rows);
        }
    });
});

// Create a prediction
app.post('/api/predictions', (req, res) => {
    const { match_id, user_name, predicted_team1_score, predicted_team2_score } = req.body;
    
    if (!match_id || predicted_team1_score === undefined || predicted_team2_score === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const query = `
        INSERT INTO predictions (match_id, user_name, predicted_team1_score, predicted_team2_score)
        VALUES (?, ?, ?, ?)
    `;
    
    db.run(query, [match_id, user_name || 'Anonymous', predicted_team1_score, predicted_team2_score], function(err) {
        if (err) {
            res.status(500).json({ error: 'Failed to create prediction' });
        } else {
            res.json({ 
                success: true, 
                prediction_id: this.lastID,
                message: 'تم حفظ التوقع بنجاح'
            });
        }
    });
});

// Get match statistics (predictions vs actual results)
app.get('/api/match-stats/:matchId', (req, res) => {
    const matchId = req.params.matchId;
    
    // Get match details
    const matchQuery = `
        SELECT m.*, 
               t1.name as team1_name, t2.name as team2_name
        FROM matches m
        JOIN teams t1 ON m.team1_id = t1.id
        JOIN teams t2 ON m.team2_id = t2.id
        WHERE m.id = ?
    `;
    
    db.get(matchQuery, [matchId], (err, match) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch match' });
        }
        
        if (!match) {
            return res.status(404).json({ error: 'Match not found' });
        }
        
        // Get predictions for this match
        db.all('SELECT * FROM predictions WHERE match_id = ?', [matchId], (err, predictions) => {
            if (err) {
                return res.status(500).json({ error: 'Failed to fetch predictions' });
            }
            
            const stats = {
                match: match,
                predictions: predictions,
                total_predictions: predictions.length,
                completed: match.status === 'completed'
            };
            
            // If match is completed, calculate accuracy
            if (match.status === 'completed' && match.team1_score !== null && match.team2_score !== null) {
                let correct_predictions = 0;
                predictions.forEach(pred => {
                    if (pred.predicted_team1_score === match.team1_score && 
                        pred.predicted_team2_score === match.team2_score) {
                        correct_predictions++;
                    }
                });
                stats.correct_predictions = correct_predictions;
                stats.accuracy_rate = predictions.length > 0 ? 
                    (correct_predictions / predictions.length * 100).toFixed(2) : 0;
            }
            
            res.json(stats);
        });
    });
});

// Admin: Create/Update match result
app.post('/api/admin/match-result', (req, res) => {
    const { match_id, team1_score, team2_score } = req.body;
    
    if (!match_id || team1_score === undefined || team2_score === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Update match
    db.run(
        'UPDATE matches SET team1_score = ?, team2_score = ?, status = ? WHERE id = ?',
        [team1_score, team2_score, 'completed', match_id],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Failed to update match result' });
            }
            
            // Update team statistics
            const team1Query = `
                UPDATE teams SET 
                    wins = wins + ?,
                    draws = draws + ?,
                    losses = losses + ?,
                    points = points + ?
                WHERE id = (SELECT team1_id FROM matches WHERE id = ?)
            `;
            const team2Query = `
                UPDATE teams SET 
                    wins = wins + ?,
                    draws = draws + ?,
                    losses = losses + ?,
                    points = points + ?
                WHERE id = (SELECT team2_id FROM matches WHERE id = ?)
            `;
            
            // Determine winner and update stats
            if (team1_score > team2_score) {
                // Team 1 wins
                db.run(team1Query, [1, 0, 0, 3, match_id]);
                db.run(team2Query, [0, 0, 1, 0, match_id]);
            } else if (team1_score < team2_score) {
                // Team 2 wins
                db.run(team1Query, [0, 0, 1, 0, match_id]);
                db.run(team2Query, [1, 0, 0, 3, match_id]);
            } else {
                // Draw
                db.run(team1Query, [0, 1, 0, 1, match_id]);
                db.run(team2Query, [0, 1, 0, 1, match_id]);
            }
            
            res.json({ success: true, message: 'تم تحديث نتيجة المباراة بنجاح' });
        }
    );
});

// Initialize default data
app.post('/api/init', (req, res) => {
    // Insert teams
    const teams = [
        ['شباب المحطة', 'المجموعة الأولى', 'fas fa-users'],
        ['ملك الصين', 'المجموعة الثانية', 'fas fa-crown'],
        ['صقور القحيم', 'المجموعة الأولى', 'fas fa-eagle'],
        ['إتحاد شديد', 'المجموعة الأولى', 'fas fa-handshake'],
        ['صقور وادي الحيد', 'المجموعة الأولى', 'fas fa-mountain'],
        ['نجوم الوادي', 'المجموعة الثانية', 'fas fa-star'],
        ['فريق المجد', 'المجموعة الثانية', 'fas fa-trophy'],
        ['إتحاد الحصين', 'المجموعة الثانية', 'fas fa-shield-alt']
    ];
    
    const insertTeam = 'INSERT OR IGNORE INTO teams (name, group_name, icon) VALUES (?, ?, ?)';
    let completed = 0;
    
    teams.forEach(team => {
        db.run(insertTeam, team, (err) => {
            if (err) console.error('Error inserting team:', err);
            completed++;
            
            if (completed === teams.length) {
                res.json({ success: true, message: 'تم تهيئة قاعدة البيانات بنجاح' });
            }
        });
    });
});

// Add new match
app.post('/api/matches', (req, res) => {
    const { team1_id, team2_id, match_date, round_number, group_name, status } = req.body;
    
    if (!team1_id || !team2_id || !match_date || !round_number) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const query = `
        INSERT INTO matches (team1_id, team2_id, match_date, round_number, group_name, status)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    db.run(query, [team1_id, team2_id, match_date, round_number, group_name || 'المجموعة الأولى', status || 'upcoming'], function(err) {
        if (err) {
            res.status(500).json({ error: 'Failed to create match' });
        } else {
            res.json({ 
                success: true, 
                match_id: this.lastID,
                message: 'تم إضافة المباراة بنجاح'
            });
        }
    });
});

// Update match
app.put('/api/matches/:id', (req, res) => {
    const matchId = req.params.id;
    const { team1_id, team2_id, match_date, round_number, group_name, status, team1_score, team2_score } = req.body;
    
    const query = `
        UPDATE matches 
        SET team1_id = ?, team2_id = ?, match_date = ?, round_number = ?, 
            group_name = ?, status = ?, team1_score = ?, team2_score = ?
        WHERE id = ?
    `;
    
    db.run(query, [team1_id, team2_id, match_date, round_number, group_name, status, team1_score, team2_score, matchId], function(err) {
        if (err) {
            res.status(500).json({ error: 'Failed to update match' });
        } else {
            res.json({ 
                success: true,
                message: 'تم تحديث المباراة بنجاح'
            });
        }
    });
});

// Delete match
app.delete('/api/matches/:id', (req, res) => {
    const matchId = req.params.id;
    
    db.run('DELETE FROM matches WHERE id = ?', [matchId], function(err) {
        if (err) {
            res.status(500).json({ error: 'Failed to delete match' });
        } else {
            // Also delete related predictions
            db.run('DELETE FROM predictions WHERE match_id = ?', [matchId]);
            res.json({ 
                success: true,
                message: 'تم حذف المباراة بنجاح'
            });
        }
    });
});

// Get leaderboard (predictions accuracy)
app.get('/api/leaderboard', (req, res) => {
    const query = `
        SELECT user_name, COUNT(*) as total_predictions,
               SUM(CASE WHEN m.team1_score = p.predicted_team1_score 
                        AND m.team2_score = p.predicted_team2_score THEN 1 ELSE 0 END) as correct_predictions
        FROM predictions p
        JOIN matches m ON p.match_id = m.id
        WHERE m.status = 'completed'
        GROUP BY user_name
        HAVING total_predictions > 0
        ORDER BY correct_predictions DESC, total_predictions DESC
    `;
    
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: 'Failed to fetch leaderboard' });
        } else {
            const leaderboard = rows.map(row => ({
                user_name: row.user_name,
                total_predictions: row.total_predictions,
                correct_predictions: row.correct_predictions,
                accuracy: ((row.correct_predictions / row.total_predictions) * 100).toFixed(2)
            }));
            res.json(leaderboard);
        }
    });
});

// Manual migration endpoint to (re)create missing tables if needed
app.post('/api/migrate', (req, res) => {
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS match_videos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            match_id INTEGER NOT NULL,
            title TEXT,
            video_url TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (match_id) REFERENCES matches(id)
        )`);
    });
    res.json({ success: true, message: 'Migration completed (tables ensured).' });
});
// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Close database on exit
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Database connection closed.');
        process.exit(0);
    });
});

