// Modern JavaScript for دوري الشهداء Website
document.addEventListener('DOMContentLoaded', function() {
    // Navigation functionality
    initNavigation();
    
    // Smooth scrolling for navigation links
    initSmoothScrolling();
    
    // Animate elements on scroll
    initScrollAnimations();
    
    // Initialize interactive elements
    initInteractiveElements();
    
    // Initialize mobile menu
    initMobileMenu();
});

// Navigation functionality
function initNavigation() {
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Add scroll effect to navbar
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
    
    // Active link highlighting
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Get target section
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Smooth scrolling for navigation links
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Animate elements on scroll
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll(`
        .section-header,
        .memorial-card,
        .team-card,
        .match-card,
        .knockout-match,
        .table-row,
        .hero-badge,
        .hero-title,
        .hero-description,
        .hero-stats,
        .hero-buttons
    `);
    
    animateElements.forEach(el => {
        el.classList.add('animate-on-scroll');
        observer.observe(el);
    });
}

// Initialize interactive elements
function initInteractiveElements() {
    // Team card interactions
    const teamCards = document.querySelectorAll('.team-card');
    teamCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Match card interactions
    const matchCards = document.querySelectorAll('.match-card');
    matchCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Button interactions
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        
        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Trophy animation on hover
    const trophy = document.querySelector('.trophy');
    if (trophy) {
        trophy.addEventListener('mouseenter', function() {
            this.style.animation = 'trophyFloat 1s ease-in-out infinite';
        });
        
        trophy.addEventListener('mouseleave', function() {
            this.style.animation = 'trophyFloat 3s ease-in-out infinite';
        });
    }
}

// Mobile menu functionality
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.classList.toggle('menu-open');
        });
        
        // Close menu when clicking on a link
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.classList.remove('menu-open');
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.classList.remove('menu-open');
            }
        });
    }
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    .animate-on-scroll {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s ease-out;
    }
    
    .animate-on-scroll.animate-in {
        opacity: 1;
        transform: translateY(0);
    }
    
    .nav-menu.active {
        display: flex;
        position: fixed;
        top: 80px;
        left: 0;
        right: 0;
        height: calc(100vh - 80px);
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.98), rgba(118, 75, 162, 0.98));
        backdrop-filter: blur(20px);
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 2rem;
        z-index: 999;
        animation: slideDown 0.3s ease-out;
    }
    
    .hamburger.active span:nth-child(1) {
        transform: rotate(45deg) translate(5px, 5px);
    }
    
    .hamburger.active span:nth-child(2) {
        opacity: 0;
    }
    
    .hamburger.active span:nth-child(3) {
        transform: rotate(-45deg) translate(7px, -6px);
    }
    
    .menu-open {
        overflow: hidden;
    }
    
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @media (max-width: 768px) {
        .nav-menu {
            display: none;
        }
        
        .hamburger {
            display: flex;
        }
    }
`;
document.head.appendChild(style);

// Performance optimization
window.addEventListener('load', function() {
    // Lazy load images
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
});

// Add loading animation
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
});

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
});

// Service Worker registration (if available)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('SW registered: ', registration);
            })
            .catch(function(registrationError) {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Video management functions
async function viewMatchVideos(matchId) {
    try {
        const response = await fetch(`http://localhost:3000/api/videos?match_id=${matchId}`);
        const videos = await response.json();
        
        if (window.showVideosModal) {
            window.showVideosModal(matchId, videos);
        } else {
            showVideosModal(matchId, videos);
        }
    } catch (error) {
        console.error('Error loading videos:', error);
        alert('خطأ في تحميل الفيديوهات');
    }
}

// Show videos modal
function showVideosModal(matchId, videos) {
    // Remove existing modal if any
    const existingModal = document.querySelector('.videos-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'videos-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>فيديوهات المباراة</h3>
                <button class="close-btn" onclick="closeVideosModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                ${videos.length > 0 ? `
                    <div class="videos-grid">
                        ${videos.map(video => `
                            <div class="video-item">
                                <div class="video-thumbnail">
                                    <i class="fas fa-play-circle"></i>
                                </div>
                                <div class="video-info">
                                    <h4>${video.title || 'فيديو المباراة'}</h4>
                                    <p>${video.description || 'لا يوجد وصف'}</p>
                                    <a href="${video.url}" target="_blank" class="watch-btn">
                                        <i class="fas fa-play"></i> مشاهدة
                                    </a>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : `
                    <div class="no-videos">
                        <i class="fas fa-video-slash"></i>
                        <p>لا توجد فيديوهات متاحة لهذه المباراة</p>
                    </div>
                `}
            </div>
        </div>
    `;
    
    // Add modal styles
    const style = document.createElement('style');
    style.textContent = `
        .videos-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        }
        
        .videos-modal .modal-content {
            background: white;
            border-radius: 15px;
            max-width: 800px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
        }
        
        .videos-modal .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px;
            border-bottom: 1px solid #eee;
        }
        
        .videos-modal .modal-header h3 {
            margin: 0;
            color: #333;
        }
        
        .videos-modal .close-btn {
            background: none;
            border: none;
            font-size: 20px;
            cursor: pointer;
            color: #666;
        }
        
        .videos-modal .modal-body {
            padding: 20px;
        }
        
        .videos-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
        }
        
        .video-item {
            border: 1px solid #eee;
            border-radius: 10px;
            padding: 15px;
            text-align: center;
        }
        
        .video-thumbnail {
            font-size: 48px;
            color: #007bff;
            margin-bottom: 10px;
        }
        
        .video-info h4 {
            margin: 0 0 10px 0;
            color: #333;
        }
        
        .video-info p {
            color: #666;
            margin-bottom: 15px;
        }
        
        .watch-btn {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: #007bff;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            text-decoration: none;
            transition: background 0.3s;
        }
        
        .watch-btn:hover {
            background: #0056b3;
        }
        
        .no-videos {
            text-align: center;
            padding: 40px;
            color: #666;
        }
        
        .no-videos i {
            font-size: 48px;
            margin-bottom: 15px;
            color: #ccc;
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeVideosModal();
        }
    });
}

// Close videos modal
function closeVideosModal() {
    const modal = document.querySelector('.videos-modal');
    if (modal) {
        modal.remove();
    }
}

// View predictions function
async function viewPredictions(matchId) {
    try {
        const response = await fetch(`http://localhost:3000/api/predictions?match_id=${matchId}`);
        const predictions = await response.json();
        
        // Create modal for predictions
        const modal = document.createElement('div');
        modal.className = 'predictions-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>توقعات المباراة</h3>
                    <button class="close-btn" onclick="closePredictionsModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${predictions.length > 0 ? `
                        <div class="predictions-list">
                            ${predictions.map(pred => `
                                <div class="prediction-item">
                                    <div class="user-info">
                                        <i class="fas fa-user"></i>
                                        <span>${pred.user_name || 'مجهول'}</span>
                                    </div>
                                    <div class="prediction-score">
                                        ${pred.home_score} - ${pred.away_score}
                                    </div>
                                    <div class="prediction-time">
                                        ${new Date(pred.created_at).toLocaleString('ar-SA')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    ` : `
                        <div class="no-predictions">
                            <i class="fas fa-chart-bar"></i>
                            <p>لا توجد توقعات متاحة لهذه المباراة</p>
                        </div>
                    `}
                </div>
            </div>
        `;
        
        // Add modal styles
        const style = document.createElement('style');
        style.textContent = `
            .predictions-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10000;
            }
            
            .predictions-modal .modal-content {
                background: white;
                border-radius: 15px;
                max-width: 600px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
            }
            
            .predictions-modal .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px;
                border-bottom: 1px solid #eee;
            }
            
            .predictions-modal .modal-header h3 {
                margin: 0;
                color: #333;
            }
            
            .predictions-modal .close-btn {
                background: none;
                border: none;
                font-size: 20px;
                cursor: pointer;
                color: #666;
            }
            
            .predictions-modal .modal-body {
                padding: 20px;
            }
            
            .predictions-list {
                display: flex;
                flex-direction: column;
                gap: 15px;
            }
            
            .prediction-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px;
                background: #f8f9fa;
                border-radius: 8px;
            }
            
            .user-info {
                display: flex;
                align-items: center;
                gap: 8px;
                color: #333;
            }
            
            .prediction-score {
                font-weight: bold;
                font-size: 18px;
                color: #007bff;
            }
            
            .prediction-time {
                color: #666;
                font-size: 12px;
            }
            
            .no-predictions {
                text-align: center;
                padding: 40px;
                color: #666;
            }
            
            .no-predictions i {
                font-size: 48px;
                margin-bottom: 15px;
                color: #ccc;
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(modal);
        
        // Close modal when clicking outside
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closePredictionsModal();
            }
        });
    } catch (error) {
        console.error('Error loading predictions:', error);
        alert('خطأ في تحميل التوقعات');
    }
}

// Close predictions modal
function closePredictionsModal() {
    const modal = document.querySelector('.predictions-modal');
    if (modal) {
        modal.remove();
    }
}