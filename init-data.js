// Initialize database with initial data for دوري الشهداء
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('football_league.db');

console.log('🚀 تهيئة قاعدة البيانات...');

db.serialize(() => {
    // Insert Teams
    console.log('📝 إضافة الفرق...');
    const teams = [
        ['شباب المحطة', 'المجموعة الأولى', 'fas fa-users', 6, 2, 0, 0],
        ['ملك الصين', 'المجموعة الثانية', 'fas fa-crown', 1, 0, 1, 0],
        ['صقور القحيم', 'المجموعة الأولى', 'fas fa-eagle', 1, 0, 1, 0],
        ['إتحاد شديد', 'المجموعة الأولى', 'fas fa-handshake', 6, 2, 0, 0],
        ['صقور وادي الحيد', 'المجموعة الأولى', 'fas fa-mountain', 4, 1, 1, 0],
        ['نجوم الوادي', 'المجموعة الثانية', 'fas fa-star', 4, 1, 1, 0],
        ['فريق المجد', 'المجموعة الثانية', 'fas fa-trophy', 9, 3, 0, 0],
        ['إتحاد الحصين', 'المجموعة الثانية', 'fas fa-shield-alt', 2, 0, 2, 0]
    ];
    
    const insertTeam = db.prepare(`INSERT OR REPLACE INTO teams 
        (name, group_name, icon, points, wins, draws, losses) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`);
    
    teams.forEach(team => {
        insertTeam.run(team);
    });
    insertTeam.finalize();
    
    console.log('✅ تم إضافة الفرق بنجاح!');
    
    // Wait a bit for teams to be inserted
    setTimeout(() => {
        // Get team IDs
        db.all('SELECT id, name FROM teams', (err, teamRows) => {
            if (err) {
                console.error('Error:', err);
                return;
            }
            
            const teamMap = {};
            teamRows.forEach(team => {
                teamMap[team.name] = team.id;
            });
            
            console.log('📝 إضافة المباريات...');
            
            // Insert Matches
            const matches = [
                // Round 1
                [teamMap['شباب المحطة'], teamMap['صقور وادي الحيد'], 12, 1, '2025-10-06', 1, 'المجموعة الأولى', 'completed'],
                [teamMap['فريق المجد'], teamMap['نجوم الوادي'], 2, 0, '2025-10-07', 1, 'المجموعة الثانية', 'completed'],
                [teamMap['إتحاد شديد'], teamMap['صقور القحيم'], 3, 0, '2025-10-08', 1, 'المجموعة الأولى', 'completed'],
                [teamMap['ملك الصين'], teamMap['إتحاد الحصين'], 1, 1, '2025-10-09', 1, 'المجموعة الثانية', 'completed'],
                
                // Round 2
                [teamMap['شباب المحطة'], teamMap['إتحاد شديد'], 2, 3, '2025-10-13', 2, 'المجموعة الأولى', 'completed'],
                [teamMap['فريق المجد'], teamMap['إتحاد الحصين'], 5, 1, '2025-10-14', 2, 'المجموعة الثانية', 'completed'],
                [teamMap['صقور وادي الحيد'], teamMap['صقور القحيم'], 4, 4, '2025-10-15', 2, 'المجموعة الأولى', 'completed'],
                [teamMap['ملك الصين'], teamMap['نجوم الوادي'], 3, 5, '2025-10-16', 2, 'المجموعة الثانية', 'completed'],
                
                // Round 3
                [teamMap['شباب المحطة'], teamMap['صقور القحيم'], 3, 0, '2025-10-20', 3, 'المجموعة الأولى', 'completed'],
                [teamMap['ملك الصين'], teamMap['فريق المجد'], 1, 5, '2025-10-21', 3, 'المجموعة الثانية', 'completed'],
                [teamMap['صقور وادي الحيد'], teamMap['إتحاد شديد'], 3, 2, '2025-10-22', 3, 'المجموعة الأولى', 'completed'],
                [teamMap['إتحاد الحصين'], teamMap['نجوم الوادي'], 4, 4, '2025-10-23', 3, 'المجموعة الثانية', 'completed'],
                
                // Round 4 (Upcoming matches for predictions)
                [teamMap['شباب المحطة'], teamMap['صقور وادي الحيد'], null, null, '2025-11-01', 4, 'المجموعة الأولى', 'upcoming'],
                [teamMap['فريق المجد'], teamMap['نجوم الوادي'], null, null, '2025-11-02', 4, 'المجموعة الثانية', 'upcoming'],
                [teamMap['إتحاد شديد'], teamMap['صقور القحيم'], null, null, '2025-11-03', 4, 'المجموعة الأولى', 'upcoming'],
                [teamMap['ملك الصين'], teamMap['إتحاد الحصين'], null, null, '2025-11-04', 4, 'المجموعة الثانية', 'upcoming'],
                
                // Knockout Stage
                [teamMap['شباب المحطة'], teamMap['نجوم الوادي'], null, null, '2025-10-30', 5, 'نصف النهائي', 'upcoming'],
                [teamMap['إتحاد شديد'], teamMap['فريق المجد'], null, null, '2025-10-31', 5, 'نصف النهائي', 'upcoming']
            ];
            
            const insertMatch = db.prepare(`INSERT OR REPLACE INTO matches 
                (team1_id, team2_id, team1_score, team2_score, match_date, round_number, group_name, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
            
            matches.forEach(match => {
                insertMatch.run(match);
            });
            insertMatch.finalize();
            
            console.log('✅ تم إضافة المباريات بنجاح!');
            
            // Insert sample video for first match (شباب المحطة vs صقور وادي الحيد - 2025-10-06)
            const getFirstMatchIdSql = `
                SELECT m.id AS match_id
                FROM matches m
                JOIN teams t1 ON m.team1_id = t1.id
                JOIN teams t2 ON m.team2_id = t2.id
                WHERE t1.name = ? AND t2.name = ? AND m.match_date = ?
                LIMIT 1
            `;
            db.get(getFirstMatchIdSql, ['شباب المحطة', 'صقور وادي الحيد', '2025-10-06'], (err, row) => {
                if (err) {
                    console.error('خطأ أثناء البحث عن المباراة الأولى:', err.message);
                } else if (row && row.match_id) {
                    const sampleVideo = {
                        match_id: row.match_id,
                        title: 'ملخص المباراة: شباب المحطة vs صقور وادي الحيد',
                        video_url: 'https://youtu.be/7pAB1tMtXlw'
                    };
                    db.run(
                        'INSERT OR IGNORE INTO match_videos (match_id, title, video_url) VALUES (?, ?, ?)',
                        [sampleVideo.match_id, sampleVideo.title, sampleVideo.video_url],
                        (e) => {
                            if (e) console.error('فشل إضافة فيديو العينة:', e.message);
                            else console.log('🎥 تم إضافة فيديو عينة للمباراة الأولى');
                        }
                    );
                } else {
                    console.log('لم يتم العثور على المباراة الأولى لإضافة فيديو عينة');
                }
                console.log('🎉 اكتمل التهيئة! يمكنك الآن استخدام النظام.');
                console.log('🌐 افتح المتصفح: http://localhost:3000');
            });
            
            db.close();
        });
    }, 1000);
});

