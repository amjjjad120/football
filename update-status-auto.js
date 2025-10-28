// Auto-update match status from database
// This script updates match cards to show their actual status from database

const API_BASE = 'http://localhost:3000/api';

// Fetch matches and update display
async function updateAllMatchesStatus() {
    try {
        const response = await fetch(`${API_BASE}/matches`);
        const matches = await response.json();
        
        matches.forEach(match => {
            // Find knockout matches too
            const matchCard = document.querySelector(`[data-match-id="${match.id}"]`);
            
            if (!matchCard) return;
            
            // Update scores if available
            if (match.team1_score !== null && match.team2_score !== null) {
                const scores = matchCard.querySelectorAll('.team-score');
                if (scores[0] && scores[1]) {
                    scores[0].textContent = match.team1_score;
                    scores[1].textContent = match.team2_score;
                }
            }
            
            // Update status
            const statusEl = matchCard.querySelector('.match-status');
            if (statusEl) {
                updateStatusDisplay(statusEl, match.status);
            }
        });
    } catch (error) {
        console.error('Error updating match status:', error);
    }
}

// Update status display
function updateStatusDisplay(element, status) {
    // Remove all status classes
    element.className = 'match-status';
    
    if (status === 'completed') {
        element.classList.add('completed');
        element.innerHTML = '<i class="fas fa-check-circle"></i><span>مكتملة</span>';
    } else if (status === 'live') {
        element.classList.add('live');
        element.innerHTML = '<i class="fas fa-circle" style="animation: pulse-dot 1s ease-in-out infinite;"></i><span>جارية</span>';
    } else {
        element.classList.add('upcoming');
        element.innerHTML = '<i class="fas fa-clock"></i><span>قادمة</span>';
    }
}

// Run on page load
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for other scripts
    setTimeout(updateAllMatchesStatus, 1000);
    
    // Auto-refresh every 30 seconds
    setInterval(updateAllMatchesStatus, 30000);
});

// Export function
window.updateMatchStatus = updateAllMatchesStatus;


