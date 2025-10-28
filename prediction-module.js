// Prediction Module for دوري الشهداء
// This module handles match predictions and data fetching

const API_BASE = 'http://localhost:3000/api';

// Render matches dynamically into the Matches and Knockout sections
async function renderMatchesDynamic() {
    const matches = await fetchMatches();
    if (!Array.isArray(matches) || matches.length === 0) return;
    
    // Group by round_number (1,2,3 => دور المجموعات), 6+ => خروج المغلوب
    const groups = {
        1: [], 2: [], 3: [],
        4: [], 5: [], // extra rounds if exist
        knockout: [], // all knockout matches (round 6+)
    };
    
    matches.forEach(m => {
        if (m.round_number >= 6) {
            groups.knockout.push(m);
        } else if (groups[m.round_number]) {
            groups[m.round_number].push(m);
        }
    });
    
    // Helper to render a match card html
    const matchCardHtml = (m) => `
        <div class="match-card" data-match-id="${m.id}">
            <div class="match-header">
                <div class="match-group ${m.group_name && m.group_name.includes('الثانية') ? 'group-2' : 'group-1'}">${m.group_name || ''}</div>
                <div class="match-date">
                    <i class="fas fa-calendar"></i>
                    <span>${m.match_date || ''}</span>
                </div>
            </div>
            <div class="match-teams">
                <div class="team">
                    <div class="team-logo"><i class="${m.team1_icon || 'fas fa-futbol'}"></i></div>
                    <span class="team-name">${m.team1_name}</span>
                    <span class="team-score">${m.team1_score ?? '-'}</span>
                </div>
                <div class="vs"><span>VS</span></div>
                <div class="team">
                    <div class="team-logo"><i class="${m.team2_icon || 'fas fa-futbol'}"></i></div>
                    <span class="team-name">${m.team2_name}</span>
                    <span class="team-score">${m.team2_score ?? '-'}</span>
                </div>
            </div>
            <div class="match-status ${m.status === 'completed' ? 'completed' : (m.status === 'live' ? 'live' : 'upcoming')}">
                ${m.status === 'completed' ? '<i class="fas fa-check-circle"></i><span>مكتملة</span>' : m.status === 'live' ? '<i class="fas fa-circle"></i><span>جارية</span>' : '<i class="fas fa-clock"></i><span>قادمة</span>'}
            </div>
         
            </div>
    `;
    
    // Render group rounds (1..3 and optional 4) into existing containers
    const roundsContainers = document.querySelectorAll('#matches .round-section .matches-grid');
    const roundArrays = [groups[1], groups[2], groups[3]];
    roundArrays.forEach((arr, idx) => {
        const grid = roundsContainers[idx];
        if (!grid) return;
        grid.innerHTML = arr.map(matchCardHtml).join('');
    });
    
    // Render semifinal (knockout)
    const semiContainers = document.querySelectorAll('#knockout .stage-matches');
    if (semiContainers[0]) {
        // We only have one stage-matches block for semi in current HTML
        const semiHtml = groups.knockoutSemi.map(m => `
            <div class="knockout-match" data-match-id="${m.id}">
                <div class="match-info">
                    <div class="match-number">${m.round_number === 5 ? 'نصف النهائي' : ''}</div>
                    <div class="match-date">${m.match_date || ''}</div>
                </div>
                <div class="match-teams">
                    <div class="team">
                        <div class="team-logo"><i class="${m.team1_icon || 'fas fa-futbol'}"></i></div>
                        <span class="team-name">${m.team1_name}</span>
                        ${m.team1_score != null ? `<span class="team-score">${m.team1_score}</span>` : ''}
                    </div>
                    <div class="vs"><span>VS</span></div>
                    <div class="team">
                        <div class="team-logo"><i class="${m.team2_icon || 'fas fa-futbol'}"></i></div>
                        <span class="team-name">${m.team2_name}</span>
                        ${m.team2_score != null ? `<span class="team-score">${m.team2_score}</span>` : ''}
                    </div>
                </div>
            </div>
        `).join('');
        semiContainers[0].innerHTML = semiHtml;
    }
    
    // Render final if exists
    const finalContainer = document.querySelector('#knockout .final-match .match-teams');
    if (finalContainer && groups.knockoutFinal.length > 0) {
        const f = groups.knockoutFinal[0];
        finalContainer.innerHTML = `
            <div class="team">
                <div class="team-logo"><i class="${f.team1_icon || 'fas fa-crown'}"></i></div>
                <span class="team-name">${f.team1_name}</span>
                ${f.team1_score != null ? `<span class="team-score">${f.team1_score}</span>` : `<span class="team-status">${f.status === 'upcoming' ? 'من نصف النهائي' : ''}</span>`}
            </div>
            <div class="vs final-vs"><span>VS</span></div>
            <div class="team">
                <div class="team-logo"><i class="${f.team2_icon || 'fas fa-crown'}"></i></div>
                <span class="team-name">${f.team2_name}</span>
                ${f.team2_score != null ? `<span class="team-score">${f.team2_score}</span>` : `<span class="team-status">${f.status === 'upcoming' ? 'من نصف النهائي' : ''}</span>`}
            </div>
        `;
    }
}

// Fetch all matches from API
async function fetchMatches() {
    try {
        const response = await fetch(`${API_BASE}/matches`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching matches:', error);
        return [];
    }
}

// Fetch teams from API
async function fetchTeams() {
    try {
        const response = await fetch(`${API_BASE}/teams`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching teams:', error);
        return [];
    }
}

// Create a prediction
async function createPrediction(matchId, userName, team1Score, team2Score) {
    try {
        const response = await fetch(`${API_BASE}/predictions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                match_id: matchId,
                user_name: userName,
                predicted_team1_score: team1Score,
                predicted_team2_score: team2Score
            })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error creating prediction:', error);
        return { success: false, error: error.message };
    }
}

// Get predictions for a match
async function getMatchPredictions(matchId) {
    try {
        const response = await fetch(`${API_BASE}/predictions/${matchId}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching predictions:', error);
        return [];
    }
}

// Get match statistics
async function getMatchStats(matchId) {
    try {
        const response = await fetch(`${API_BASE}/match-stats/${matchId}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching match stats:', error);
        return null;
    }
}

// Get leaderboard
async function getLeaderboard() {
    try {
        const response = await fetch(`${API_BASE}/leaderboard`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        return [];
    }
}

// Fetch videos for a match
async function fetchVideos(matchId) {
    try {
        const response = await fetch(`${API_BASE}/videos?match_id=${matchId}`);
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Error fetching videos:', error);
        return [];
    }
}

// Extract embeddable iframe HTML for common providers (YouTube)
function getEmbedHtml(url) {
    try {
        const cleaned = url.trim().replace(/^@+/, '');
        const u = new URL(cleaned);
        // YouTube long link
        if (u.hostname.includes('youtube.com')) {
            // watch?v=
            let id = u.searchParams.get('v');
            // shorts/ID
            if (!id && u.pathname.includes('/shorts/')) {
                id = u.pathname.split('/').pop();
            }
            if (id) {
                return `<iframe width="100%" height="315" src="https://www.youtube.com/embed/${id}" title="YouTube video" frameborder="0" allowfullscreen></iframe>`;
            }
        }
        // YouTube short link
        if (u.hostname.includes('youtu.be')) {
            const id = u.pathname.replace('/', '').split('?')[0];
            if (id) {
                return `<iframe width="100%" height="315" src="https://www.youtube.com/embed/${id}" title="YouTube video" frameborder="0" allowfullscreen></iframe>`;
            }
        }
        // Vimeo
        if (u.hostname.includes('vimeo.com')) {
            const id = u.pathname.split('/').pop();
            if (id) {
                return `<iframe width="100%" height="315" src="https://player.vimeo.com/video/${id}" frameborder="0" allowfullscreen></iframe>`;
            }
        }
    } catch (_) {}
    // Fallback: direct link
    return `<a href="${url}" target="_blank" rel="noopener">فتح الفيديو</a>`;
}

// Show videos modal for a match
async function showVideosModal(matchId) {
    const videos = await fetchVideos(matchId);
    const modal = document.createElement('div');
    modal.className = 'prediction-modal';
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3>فيديوهات المباراة</h3>
                <button class="modal-close" onclick="this.closest('.prediction-modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                ${videos.length === 0 ? '<p>لا توجد فيديوهات لهذه المباراة</p>' : videos.map(v => `
                    <div style="margin-bottom: 1rem;">
                        <div style="font-weight:700; margin-bottom: .5rem;">${v.title || 'فيديو'}</div>
                        ${getEmbedHtml(v.video_url)}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Add video buttons to match/knockout cards
function addVideoButtons() {
    const cards = document.querySelectorAll('.match-card, .knockout-match');
    cards.forEach(card => {
        if (!card.dataset.matchId) return;
        if (card.querySelector('.view-videos-btn')) return;
        const btn = document.createElement('button');
        btn.className = 'btn btn-secondary view-videos-btn';
        btn.innerHTML = '<i class="fas fa-video"></i> عرض الفيديو';
        btn.addEventListener('click', async () => {
            await showVideosModal(card.dataset.matchId);
        });
        const statusSection = card.querySelector('.match-status');
        if (statusSection && statusSection.parentNode) {
            statusSection.parentNode.appendChild(btn);
        } else {
            card.appendChild(btn);
        }
    });
}

// Initialize database with default data
async function initDatabase() {
    try {
        const response = await fetch(`${API_BASE}/init`, {
            method: 'POST'
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error initializing database:', error);
        return { success: false, error: error.message };
    }
}

// Create prediction modal
function createPredictionModal(match) {
    const modal = document.createElement('div');
    modal.className = 'prediction-modal';
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3>توقع نتيجة المباراة</h3>
                <button class="modal-close" onclick="this.closest('.prediction-modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="match-info">
                    <div class="prediction-team">
                        <i class="${match.team1_icon}"></i>
                        <span>${match.team1_name}</span>
                    </div>
                    <div class="vs-prediction">VS</div>
                    <div class="prediction-team">
                        <i class="${match.team2_icon}"></i>
                        <span>${match.team2_name}</span>
                    </div>
                </div>
                <form class="prediction-form" id="prediction-form">
                    <div class="form-group">
                        <label>اسمك:</label>
                        <input type="text" name="user_name" required placeholder="أدخل اسمك">
                    </div>
                    <div class="score-inputs">
                        <div class="score-input">
                            <label>${match.team1_name}</label>
                            <input type="number" name="team1_score" min="0" max="20" required>
                        </div>
                        <span class="vs-text">VS</span>
                        <div class="score-input">
                            <label>${match.team2_name}</label>
                            <input type="number" name="team2_score" min="0" max="20" required>
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-paper-plane"></i>
                            حفظ التوقع
                        </button>
                        <button type="button" class="btn btn-secondary" onclick="this.closest('.prediction-modal').remove()">
                            إلغاء
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    const form = modal.querySelector('#prediction-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const userName = formData.get('user_name');
        const team1Score = parseInt(formData.get('team1_score'));
        const team2Score = parseInt(formData.get('team2_score'));
        
        const result = await createPrediction(match.id, userName, team1Score, team2Score);
        
        if (result.success) {
            alert('تم حفظ توقعك بنجاح!');
            modal.remove();
        } else {
            alert('فشل في حفظ التوقع. حاول مرة أخرى.');
        }
    });
    
    return modal;
}

// Add prediction button to match cards
function addPredictionButtons() {
    const matchCards = document.querySelectorAll('.match-card');
    matchCards.forEach(card => {
        // Check if button already exists
        if (card.querySelector('.predict-btn')) return;
        
        const matchStatus = card.querySelector('.match-status');
        // Only allow predictions for upcoming matches
        if (!matchStatus || matchStatus.classList.contains('completed') || matchStatus.classList.contains('live')) {
            // Ensure no leftover predict button
            const existing = card.querySelector('.predict-btn');
            if (existing) existing.remove();
            return;
        }
        const predictBtn = document.createElement('button');
        predictBtn.className = 'btn btn-primary predict-btn';
        predictBtn.innerHTML = '<i class="fas fa-brain"></i> توقع النتيجة';
        
        predictBtn.addEventListener('click', async () => {
            const matchId = card.dataset.matchId;
            if (!matchId) {
                alert('خطأ: لم يتم العثور على معلومات المباراة');
                return;
            }
            
            // Fetch match details
            const matches = await fetchMatches();
            const match = matches.find(m => m.id == matchId);
            
            if (match) {
                createPredictionModal(match);
            } else {
                alert('خطأ: لم يتم العثور على المباراة');
            }
        });
        
        matchStatus.parentNode.appendChild(predictBtn);
    });
}

// Update match cards with data from API
async function updateMatchCards() {
    const matches = await fetchMatches();
    
    matches.forEach(match => {
        // Find card by match_id from data attribute
        const matchCard = document.querySelector(`.match-card[data-match-id="${match.id}"]`);
        
        if (!matchCard) return;
        
        // Update scores
        if (match.team1_score !== null && match.team2_score !== null) {
            const scores = matchCard.querySelectorAll('.team-score');
            if (scores[0] && scores[1]) {
                scores[0].textContent = match.team1_score;
                scores[1].textContent = match.team2_score;
            }
        }
        
        // Update status based on database
        const statusEl = matchCard.querySelector('.match-status');
        if (statusEl) {
            updateMatchStatus(statusEl, match.status);
        }
    });
}

// Update match status display
function updateMatchStatus(statusEl, status) {
    statusEl.className = 'match-status';
    
    if (status === 'completed') {
        statusEl.classList.add('completed');
        statusEl.innerHTML = '<i class="fas fa-check-circle"></i><span>مكتملة</span>';
    } else if (status === 'live') {
        statusEl.classList.add('live');
        statusEl.innerHTML = '<i class="fas fa-circle" style="animation: pulse-dot 1s ease-in-out infinite;"></i><span>جارية</span>';
    } else {
        statusEl.classList.add('upcoming');
        statusEl.innerHTML = '<i class="fas fa-clock"></i><span>قادمة</span>';
    }

    // Control predict button visibility based on status
    const card = statusEl.closest('.match-card');
    if (!card) return;
    const predictBtn = card.querySelector('.predict-btn');
    if (status === 'upcoming') {
        // Add if missing
        if (!predictBtn) {
            const btn = document.createElement('button');
            btn.className = 'btn btn-primary predict-btn';
            btn.innerHTML = '<i class="fas fa-brain"></i> توقع النتيجة';
            btn.addEventListener('click', async () => {
                const matchId = card.dataset.matchId;
                if (!matchId) return alert('خطأ: لم يتم العثور على معلومات المباراة');
                const matches = await fetchMatches();
                const match = matches.find(m => m.id == matchId);
                if (match) createPredictionModal(match);
            });
            statusEl.parentNode.appendChild(btn);
        }
    } else if (predictBtn) {
        predictBtn.remove();
    }
}

// Show prediction results
async function showPredictionResults(matchId) {
    const stats = await getMatchStats(matchId);
    if (!stats) return;
    
    const modal = document.createElement('div');
    modal.className = 'prediction-modal';
    modal.innerHTML = `
        <div class="modal-overlay"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3>نتائج التوقعات</h3>
                <button class="modal-close" onclick="this.closest('.prediction-modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="match-result">
                    <h4>النتيجة الفعلية:</h4>
                    <div class="score-display">
                        <span>${stats.match.team1_name}: ${stats.match.team1_score || 'لم يتم اللعب'}</span>
                        <span>VS</span>
                        <span>${stats.match.team2_name}: ${stats.match.team2_score || 'لم يتم اللعب'}</span>
                    </div>
                </div>
                ${stats.completed && stats.accuracy_rate ? `
                    <div class="accuracy-display">
                        <i class="fas fa-chart-line"></i>
                        <span>معدل الدقة: ${stats.accuracy_rate}%</span>
                        <span>توقعات صحيحة: ${stats.correct_predictions} من ${stats.total_predictions}</span>
                    </div>
                ` : ''}
                <div class="predictions-list">
                    <h4>التوقعات (${stats.total_predictions}):</h4>
                    <div class="predictions-container">
                        ${stats.predictions.length > 0 ? stats.predictions.map(pred => `
                            <div class="prediction-item">
                                <strong>${pred.user_name}:</strong>
                                <span>${pred.predicted_team1_score} - ${pred.predicted_team2_score}</span>
                                ${stats.match.status === 'completed' ? `
                                    <i class="fas ${pred.predicted_team1_score === stats.match.team1_score && 
                                        pred.predicted_team2_score === stats.match.team2_score ? 
                                        'fa-check-circle success' : 'fa-times-circle failure'}"></i>
                                ` : ''}
                            </div>
                        `).join('') : '<p>لا توجد توقعات بعد</p>'}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Initialize prediction system
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Initializing prediction system...');
    
    // Wait for DOM to be fully loaded
    setTimeout(async () => {
        // Render matches dynamically from DB
        await renderMatchesDynamic();
        // Wire prediction/view buttons + videos
        addPredictionButtons();
        addViewPredictionButtons();
        addVideoButtons();
        // Ensure status and scores are synced
        await updateMatchCards();
    }, 500);
});

// Add "View Predictions" button function
function addViewPredictionButtons() {
    const matchCards = document.querySelectorAll('.match-card');
    matchCards.forEach(card => {
        if (card.querySelector('.view-predictions-btn')) return;
        
        const viewBtn = document.createElement('button');
        viewBtn.className = 'btn btn-secondary view-predictions-btn';
        viewBtn.innerHTML = '<i class="fas fa-users"></i> عرض التوقعات';
        
        viewBtn.addEventListener('click', async () => {
            const matchId = card.dataset.matchId;
            if (matchId) {
                await showPredictionResults(matchId);
            } else {
                alert('خطأ: لم يتم العثور على معرف المباراة');
            }
        });
        
        const statusSection = card.querySelector('.match-status').parentNode;
        statusSection.appendChild(viewBtn);
    });
}

// Load and render knockout matches
async function loadKnockoutMatches() {
    try {
        const response = await fetch(`${API_BASE}/knockout`);
        const knockoutMatches = await response.json();
        
        const knockoutSection = document.getElementById('knockout-section');
        if (!knockoutSection) return;
        
        // Group knockout matches by stage
        const knockoutStages = {
            'ربع النهائي': knockoutMatches.filter(m => m.round_number === 6),
            'نصف النهائي': knockoutMatches.filter(m => m.round_number === 7),
            'المركز الثالث': knockoutMatches.filter(m => m.round_number === 8),
            'النهائي': knockoutMatches.filter(m => m.round_number === 9)
        };
        
        let knockoutHTML = '<div class="knockout-bracket">';
        
        Object.keys(knockoutStages).forEach(stageName => {
            const stageMatches = knockoutStages[stageName];
            if (stageMatches.length > 0) {
                knockoutHTML += `
                    <div class="knockout-round">
                        <h3>${stageName}</h3>
                        <div class="knockout-matches">
                            ${stageMatches.map(renderKnockoutMatchCard).join('')}
                        </div>
                    </div>
                `;
            }
        });
        
        knockoutHTML += '</div>';
        knockoutSection.innerHTML = knockoutHTML;
        
        // Add event listeners
        addKnockoutEventListeners();
        
    } catch (error) {
        console.error('Error loading knockout matches:', error);
        const knockoutSection = document.getElementById('knockout-section');
        if (knockoutSection) {
            knockoutSection.innerHTML = '<p>خطأ في تحميل مباريات خروج المغلوب</p>';
        }
    }
}

// Render individual knockout match card
function renderKnockoutMatchCard(match) {
    const team1Name = match.team1_name || 'TBD';
    const team2Name = match.team2_name || 'TBD';
    const team1Icon = match.team1_icon || 'fas fa-question';
    const team2Icon = match.team2_icon || 'fas fa-question';
    
    const scoreDisplay = match.team1_score !== null && match.team2_score !== null ? 
        `<div class="knockout-score">${match.team1_score} - ${match.team2_score}</div>` : '';
    
    return `
        <div class="knockout-match" data-match-id="${match.id}">
            <div class="knockout-teams">
                <div class="knockout-team">
                    <i class="${team1Icon}"></i>
                    <span>${team1Name}</span>
                </div>
                <div class="vs">VS</div>
                <div class="knockout-team">
                    <i class="${team2Icon}"></i>
                    <span>${team2Name}</span>
                </div>
            </div>
            <div class="knockout-date">${match.match_date}</div>
            <div class="knockout-status status-${match.status}">${getStatusText(match.status)}</div>
            ${scoreDisplay}
            <div class="knockout-actions">
                <button class="btn-prediction" onclick="openPredictionModal(${match.id})" 
                        ${match.status !== 'upcoming' ? 'style="display:none"' : ''}>
                    توقع النتيجة
                </button>
                <button class="btn-view-predictions" onclick="viewPredictions(${match.id})">
                    عرض التوقعات
                </button>
                <button class="btn-view-video" onclick="viewMatchVideos(${match.id})">
                    عرض الفيديو
                </button>
            </div>
        </div>
    `;
}

// Add event listeners for knockout matches
function addKnockoutEventListeners() {
    // Add any specific event listeners for knockout matches
    console.log('Knockout event listeners added');
}

// View match videos for knockout matches
async function viewMatchVideos(matchId) {
    try {
        const response = await fetch(`${API_BASE}/videos?match_id=${matchId}`);
        const videos = await response.json();
        
        if (videos.length === 0) {
            alert('لا توجد فيديوهات لهذه المباراة');
            return;
        }
        
        // Get match details
        const matchResponse = await fetch(`${API_BASE}/matches/${matchId}`);
        const match = await matchResponse.json();
        
        createVideoModal(match, videos);
    } catch (error) {
        console.error('Error loading match videos:', error);
        alert('خطأ في تحميل الفيديوهات');
    }
}

// Helper function to get status text
function getStatusText(status) {
    const statusMap = {
        'upcoming': 'قادمة',
        'live': 'جارية',
        'completed': 'مكتملة'
    };
    return statusMap[status] || 'غير محدد';
}

// Export functions
window.predictionModule = {
    fetchMatches,
    fetchTeams,
    createPrediction,
    getMatchPredictions,
    getMatchStats,
    getLeaderboard,
    initDatabase,
    loadKnockoutMatches
};

