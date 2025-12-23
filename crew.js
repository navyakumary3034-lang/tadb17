/* ============================================
   CREW PAGE - DYNAMIC DATA LOADING
   Loads staff and cast from synced data
   ============================================ */

// Load crew data from sync
function loadCrewData() {
    if (typeof crewSync === 'undefined') {
        console.error('Crew sync manager not loaded');
        return [];
    }
    
    return crewSync.loadCrewData();
}

// Render cast grid
function renderCastGrid() {
    const castGrid = document.querySelector('.cast-grid');
    if (!castGrid) return;
    
    const crewData = loadCrewData();
    
    if (crewData.length === 0) {
        castGrid.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem; grid-column: 1/-1;">No artists found. Add posts with cast and staff to see them here.</p>';
        return;
    }
    
    castGrid.innerHTML = crewData.map((artist, index) => `
        <div class="cast-card" data-cast="${index}">
            <button class="cast-btn">
                <div class="cast-icon">
                    <div class="cast-icon-bg"></div>
                    <img src="${artist.image || 'https://via.placeholder.com/300x300/0b4bcc/ffffff?text=No+Image'}" alt="${artist.name}">
                </div>
                <p class="cast-name">${artist.name}</p>
            </button>
        </div>
    `).join('');
    
    // Re-attach click handlers
    attachCastCardHandlers();
}

// Attach click handlers to cast cards
function attachCastCardHandlers() {
    const castCards = document.querySelectorAll('.cast-card');
    const crewData = loadCrewData();
    
    castCards.forEach((card, index) => {
        const btn = card.querySelector('.cast-btn');
        btn.addEventListener('click', () => {
            openCastModal(crewData[index]);
        });
    });
}

// Open cast modal with artist data
function openCastModal(artist) {
    const modal = document.getElementById('castModal');
    if (!modal) return;
    
    // Set modal data
    document.getElementById('modalName').textContent = artist.name;
    document.getElementById('modalRole').textContent = artist.type || 'Voice Artist';
    document.getElementById('modalCVName').textContent = `CV: ${artist.name}`;
    document.getElementById('modalImage').src = artist.image || '';
    document.getElementById('modalCardImage').src = artist.image || '';
    
    // Set works count
    const totalWorks = (artist.dubbedCharacters?.length || 0) + (artist.staffWorks?.length || 0);
    document.getElementById('worksCount').textContent = totalWorks;
    
    // Render dubbed characters
    const dubbedList = document.getElementById('dubbedCharactersList');
    if (artist.dubbedCharacters && artist.dubbedCharacters.length > 0) {
        dubbedList.innerHTML = artist.dubbedCharacters.map(char => `
            <div class="dubbed-character-item">
                <img src="${char.characterImage || 'https://via.placeholder.com/100x100'}" alt="${char.characterName}">
                <div class="dubbed-character-info">
                    <h5>${char.characterName}</h5>
                    <p>${char.animeTitle}</p>
                    ${char.platform ? `<span class="platform-badge">${char.platform}</span>` : ''}
                </div>
            </div>
        `).join('');
    } else {
        dubbedList.innerHTML = '<p style="color: #666;">No dubbed characters yet</p>';
    }
    
    // Render staff works
    const staffList = document.getElementById('staffWorksList');
    if (artist.staffWorks && artist.staffWorks.length > 0) {
        staffList.innerHTML = artist.staffWorks.map(work => `
            <div class="staff-work-item">
                <div class="staff-work-info">
                    <h5>${work.role}</h5>
                    <p>${work.animeTitle}</p>
                    ${work.platform ? `<span class="platform-badge">${work.platform}</span>` : ''}
                </div>
            </div>
        `).join('');
    } else {
        staffList.innerHTML = '<p style="color: #666;">No staff works yet</p>';
    }
    
    // Show modal
    modal.classList.add('active');
}

// Search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchToggleBtn = document.getElementById('searchToggleBtn');
    const searchBoxContainer = document.getElementById('searchBoxContainer');
    const searchClearBtn = document.getElementById('searchClearBtn');
    const searchResultsInfo = document.getElementById('searchResultsInfo');
    
    if (searchToggleBtn) {
        searchToggleBtn.addEventListener('click', () => {
            searchBoxContainer.classList.toggle('active');
            if (searchBoxContainer.classList.contains('active')) {
                searchInput.focus();
            }
        });
    }
    
    if (searchClearBtn) {
        searchClearBtn.addEventListener('click', () => {
            searchInput.value = '';
            renderCastGrid();
            searchResultsInfo.textContent = '';
        });
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            
            if (query === '') {
                renderCastGrid();
                searchResultsInfo.textContent = '';
                return;
            }
            
            const results = crewSync.searchArtists(query);
            
            // Render search results
            const castGrid = document.querySelector('.cast-grid');
            if (results.length === 0) {
                castGrid.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem; grid-column: 1/-1;">No results found</p>';
                searchResultsInfo.textContent = 'No results found';
            } else {
                castGrid.innerHTML = results.map((artist, index) => `
                    <div class="cast-card" data-cast="${index}">
                        <button class="cast-btn">
                            <div class="cast-icon">
                                <div class="cast-icon-bg"></div>
                                <img src="${artist.image || 'https://via.placeholder.com/300x300/0b4bcc/ffffff?text=No+Image'}" alt="${artist.name}">
                            </div>
                            <p class="cast-name">${artist.name}</p>
                        </button>
                    </div>
                `).join('');
                
                searchResultsInfo.textContent = `Found ${results.length} result(s)`;
                
                // Re-attach handlers for search results
                const castCards = document.querySelectorAll('.cast-card');
                castCards.forEach((card, index) => {
                    const btn = card.querySelector('.cast-btn');
                    btn.addEventListener('click', () => {
                        openCastModal(results[index]);
                    });
                });
            }
        });
    }
}

// Close modal
function initializeModals() {
    const modals = document.querySelectorAll('.modal');
    
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.modal-close');
        const overlay = modal.querySelector('.modal-overlay');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
            });
        }
        
        if (overlay) {
            overlay.addEventListener('click', () => {
                modal.classList.remove('active');
            });
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('⏳ Waiting for crew sync to complete...');
});

// Listen for sync completion
window.addEventListener('crewSyncComplete', () => {
    console.log('✓ Sync complete, rendering crew page...');
    renderCastGrid();
    initializeSearch();
    initializeModals();
    console.log('✓ Crew page initialized');
});
            {
                characterName: "Sasuke Uchiha",
                animeTitle: "Naruto",
                characterImage: "https://i.pinimg.com/736x/2b/4e/34/2b4e34656752fedb576d7b3c7d06bc6e.jpg"
            },
            {
                characterName: "Zoro",
                animeTitle: "One Piece",
                characterImage: "https://i.pinimg.com/736x/2b/4e/34/2b4e34656752fedb576d7b3c7d06bc6e.jpg"
            }
        ]
    },
    {
        name: "Character Name 3",
        role: "Antagonist",
        cv: "Voice Actor 3",
        image: "https://via.placeholder.com/400x600/0b4bcc/ffffff?text=Character+3",
        description: "The primary antagonist with complex motivations and a mysterious past.",
        dubbedCharacters: [
            {
                characterName: "Light Yagami",
                animeTitle: "Death Note",
                characterImage: "https://i.pinimg.com/736x/2b/4e/34/2b4e34656752fedb576d7b3c7d06bc6e.jpg"
            }
        ]
    },
    {
        name: "Character Name 4",
        role: "Supporting Character",
        cv: "Voice Actor 4",
        image: "https://via.placeholder.com/400x600/0b4bcc/ffffff?text=Character+4",
        description: "A wise mentor figure who guides the protagonist on their journey.",
        dubbedCharacters: []
    },
    {
        name: "Character Name 5",
        role: "Main Character",
        cv: "Voice Actor 5",
        image: "https://via.placeholder.com/400x600/0b4bcc/ffffff?text=Character+5",
        description: "Another main character with unique abilities and a strong sense of justice.",
        dubbedCharacters: []
    },
    {
        name: "Character Name 6",
        role: "Supporting Character",
        cv: "Voice Actor 6",
        image: "https://via.placeholder.com/400x600/0b4bcc/ffffff?text=Character+6",
        description: "A mysterious character whose true intentions are revealed later in the story.",
        dubbedCharacters: []
    },
    {
        name: "Character Name 7",
        role: "Supporting Character",
        cv: "Voice Actor 7",
        image: "https://via.placeholder.com/400x600/0b4bcc/ffffff?text=Character+7",
        description: "A cheerful and optimistic character who brings light to dark situations.",
        dubbedCharacters: []
    },
    {
        name: "Character Name 8",
        role: "Supporting Character",
        cv: "Voice Actor 8",
        image: "https://via.placeholder.com/400x600/0b4bcc/ffffff?text=Character+8",
        description: "A skilled fighter with a troubled past seeking redemption.",
        dubbedCharacters: []
    }
];

const staffComments = [
    {
        role: "Producer",
        name: "Jane Smith",
        comment: "We are thrilled to bring this amazing story to life. The dedication and passion of our entire team has made this project truly special. We hope audiences around the world will enjoy this journey as much as we enjoyed creating it."
    }
];

// Modal Elements
const castModal = document.getElementById('castModal');
const staffModal = document.getElementById('staffModal');
const modalCardImage = document.getElementById('modalCardImage');
const modalImage = document.getElementById('modalImage');
const modalRole = document.getElementById('modalRole');
const modalCVName = document.getElementById('modalCVName');
const modalName = document.getElementById('modalName');
const modalBody = document.getElementById('modalBody');

const staffModalRole = document.getElementById('staffModalRole');
const staffModalName = document.getElementById('staffModalName');
const staffModalBody = document.getElementById('staffModalBody');

// Character Details Modal Elements
const characterDetailsModal = document.getElementById('characterDetailsModal');
const charDetailsImage = document.getElementById('charDetailsImage');
const charDetailsName = document.getElementById('charDetailsName');
const charDetailsAnime = document.getElementById('charDetailsAnime');
const charDetailsCV = document.getElementById('charDetailsCV');

// Cast Card Click Handler
const castCards = document.querySelectorAll('.cast-card');
castCards.forEach((card, index) => {
    card.addEventListener('click', () => {
        const data = castData[index];
        const cardImage = card.querySelector('.cast-icon img').src;
        if (data) {
            openCastModal(data, cardImage);
        }
    });
});

// Staff Comment Button Click Handler
const staffCommentBtns = document.querySelectorAll('.staff-comment-btn');
staffCommentBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const staffIndex = parseInt(btn.getAttribute('data-staff'));
        const data = staffComments[staffIndex];
        if (data) {
            openStaffModal(data);
        }
    });
});

// Open Cast Modal
function openCastModal(data, cardImage) {
    modalCardImage.src = cardImage;
    modalImage.src = data.image;
    modalRole.textContent = data.role;
    modalCVName.textContent = `CV: ${data.cv}`;
    modalName.textContent = data.name;
    
    // Set works count
    const worksCount = data.dubbedCharacters ? data.dubbedCharacters.length : 0;
    document.getElementById('worksCount').textContent = worksCount;
    
    // Populate dubbed characters
    const dubbedList = document.getElementById('dubbedCharactersList');
    dubbedList.innerHTML = '';
    
    if (data.dubbedCharacters && data.dubbedCharacters.length > 0) {
        data.dubbedCharacters.forEach((char, index) => {
            const charItem = document.createElement('div');
            charItem.className = 'dubbed-character-item';
            
            charItem.innerHTML = `
                <div class="dubbed-character-img-wrapper">
                    <img src="${char.characterImage}" alt="${char.characterName}" class="dubbed-character-img">
                    <img src="https://horimiya-anime.com/assets/img/main/btn_onair1.png" alt="Border" class="dubbed-character-border">
                </div>
                <div class="read-more-section">
                    <span class="read-more-text">Read More</span>
                    <img src="https://horimiya-anime.com/assets/img/staffcast/icon_cmnt.svg" alt="Info" class="read-more-icon">
                </div>
            `;
            
            // Add click event to show character details modal
            charItem.addEventListener('click', () => {
                openCharacterDetailsModal(char, data.cv);
            });
            
            dubbedList.appendChild(charItem);
        });
    } else {
        dubbedList.innerHTML = '<p style="text-align: center; color: #999; font-size: 0.75rem; padding: 1rem;">No dubbed characters yet</p>';
    }
    
    // Populate staff works
    const staffWorksList = document.getElementById('staffWorksList');
    staffWorksList.innerHTML = '';
    
    if (data.staffWorks && data.staffWorks.length > 0) {
        data.staffWorks.forEach((staff, index) => {
            const staffItem = document.createElement('div');
            staffItem.className = 'staff-work-item';
            
            staffItem.innerHTML = `
                <div class="staff-work-img-wrapper">
                    <img src="${staff.staffImage}" alt="${staff.role}" class="staff-work-img">
                    <img src="https://horimiya-anime.com/assets/img/main/btn_onair1.png" alt="Border" class="staff-work-border">
                </div>
                <span class="staff-work-role">${staff.role}</span>
            `;
            
            staffWorksList.appendChild(staffItem);
        });
    } else {
        staffWorksList.innerHTML = '<p style="text-align: center; color: #999; font-size: 0.75rem; padding: 1rem;">No staff works yet</p>';
    }
    
    castModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Open Staff Modal
function openStaffModal(data) {
    staffModalRole.textContent = data.role;
    staffModalName.textContent = data.name;
    staffModalBody.innerHTML = `<p>${data.comment}</p>`;
    
    staffModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Open Character Details Modal
function openCharacterDetailsModal(char, voiceActor) {
    charDetailsImage.src = char.characterImage;
    charDetailsName.textContent = char.characterName;
    charDetailsAnime.textContent = char.animeTitle;
    charDetailsCV.textContent = `CV: ${voiceActor}`;
    
    characterDetailsModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close Modal Function
function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Close Button Click Handlers
const closeButtons = document.querySelectorAll('.modal-close');
closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        closeModal(castModal);
        closeModal(staffModal);
        closeModal(characterDetailsModal);
    });
});

// Overlay Click Handlers
const overlays = document.querySelectorAll('.modal-overlay');
overlays.forEach(overlay => {
    overlay.addEventListener('click', () => {
        closeModal(castModal);
        closeModal(staffModal);
        closeModal(characterDetailsModal);
    });
});

// Escape Key Handler
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal(castModal);
        closeModal(staffModal);
        closeModal(characterDetailsModal);
    }
});

// Prevent modal content click from closing
document.querySelectorAll('.modal-content').forEach(content => {
    content.addEventListener('click', (e) => {
        e.stopPropagation();
    });
});

// Stats Counter Animation
function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60fps
    let current = 0;
    
    const updateCounter = () => {
        current += increment;
        if (current < target) {
            element.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };
    
    updateCounter();
}

// Intersection Observer for Stats Animation
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumbers = entry.target.querySelectorAll('.stat-number');
            statNumbers.forEach(num => {
                if (num.textContent === '0') {
                    animateCounter(num);
                }
            });
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

// Observe stats section
const statsSection = document.querySelector('.stats-section');
if (statsSection) {
    statsObserver.observe(statsSection);
}

console.log('Staff & Cast page loaded successfully');

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Sort cast data by number of dubbed works (descending)
    castData.sort(function(a, b) {
        const aWorks = a.dubbedCharacters ? a.dubbedCharacters.length : 0;
        const bWorks = b.dubbedCharacters ? b.dubbedCharacters.length : 0;
        return bWorks - aWorks; // Highest first
    });
    
    // Update card data attributes and add serial numbers to names after sorting
    const castCards = document.querySelectorAll('.cast-card');
    castCards.forEach(function(card, index) {
        card.setAttribute('data-cast', index);
        const rank = index + 1;
        
        // Add rank class for top 3
        if (rank === 1) {
            card.classList.add('rank-gold');
        } else if (rank === 2) {
            card.classList.add('rank-silver');
        } else if (rank === 3) {
            card.classList.add('rank-bronze');
        }
        
        const castName = card.querySelector('.cast-name');
        if (castName) {
            castName.setAttribute('data-rank', rank);
        }
    });
    
    // Search Functionality
    const searchToggleBtn = document.getElementById('searchToggleBtn');
    const searchBoxContainer = document.getElementById('searchBoxContainer');
    const searchInput = document.getElementById('searchInput');
    const searchClearBtn = document.getElementById('searchClearBtn');
    const searchResultsInfo = document.getElementById('searchResultsInfo');

    console.log('Search elements:', {
        searchToggleBtn: !!searchToggleBtn,
        searchBoxContainer: !!searchBoxContainer,
        searchInput: !!searchInput,
        searchClearBtn: !!searchClearBtn,
        searchResultsInfo: !!searchResultsInfo,
        castCardsCount: castCards.length
    });

    if (searchToggleBtn && searchBoxContainer && searchInput && searchClearBtn && searchResultsInfo) {
        // Toggle search box
        searchToggleBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Search button clicked');
            searchBoxContainer.classList.toggle('show');
            if (searchBoxContainer.classList.contains('show')) {
                setTimeout(function() {
                    searchInput.focus();
                }, 100);
            }
        });

        // Search functionality
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase().trim();
            console.log('Searching for:', searchTerm);
            
            // Show/hide clear button
            if (searchTerm) {
                searchClearBtn.classList.add('show');
            } else {
                searchClearBtn.classList.remove('show');
            }
            
            // Filter cards
            let visibleCount = 0;
            
            castCards.forEach(function(card, index) {
                const data = castData[index];
                if (!data) return;
                
                // Search in character name, voice actor name, and dubbed characters
                const characterName = data.name.toLowerCase();
                const voiceActor = data.cv.toLowerCase();
                
                // Search in dubbed characters (anime titles and character names)
                let foundInDubbed = false;
                if (data.dubbedCharacters && data.dubbedCharacters.length > 0) {
                    foundInDubbed = data.dubbedCharacters.some(function(char) {
                        return char.characterName.toLowerCase().includes(searchTerm) ||
                               char.animeTitle.toLowerCase().includes(searchTerm);
                    });
                }
                
                // Check if search term matches
                const matches = characterName.includes(searchTerm) || 
                               voiceActor.includes(searchTerm) ||
                               foundInDubbed;
                
                if (matches || !searchTerm) {
                    card.classList.remove('hide');
                    visibleCount++;
                } else {
                    card.classList.add('hide');
                }
            });
            
            // Update results info
            if (searchTerm) {
                if (visibleCount === 0) {
                    searchResultsInfo.textContent = 'No results found';
                    searchResultsInfo.style.color = '#d7004a';
                } else {
                    searchResultsInfo.textContent = 'Found ' + visibleCount + ' result' + (visibleCount !== 1 ? 's' : '');
                    searchResultsInfo.style.color = '#0b4bcc';
                }
            } else {
                searchResultsInfo.textContent = '';
            }
        });

        // Clear search
        searchClearBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Clear button clicked');
            searchInput.value = '';
            searchClearBtn.classList.remove('show');
            searchResultsInfo.textContent = '';
            
            // Show all cards
            castCards.forEach(function(card) {
                card.classList.remove('hide');
            });
            
            searchInput.focus();
        });
    } else {
        console.error('Some search elements not found!');
    }
});

// Story Stats Animation
const storyStatsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const storyStatNumbers = entry.target.querySelectorAll('.story-stat-number');
            storyStatNumbers.forEach(num => {
                if (num.textContent === '0') {
                    animateCounter(num);
                }
            });
            storyStatsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

// Observe story stats
const storyStats = document.querySelector('.story-stats');
if (storyStats) {
    storyStatsObserver.observe(storyStats);
}

// Intro Stats Animation
const introStatsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const introStatNumbers = entry.target.querySelectorAll('.intro-stat-number');
            introStatNumbers.forEach(num => {
                if (num.textContent === '0') {
                    animateCounter(num);
                }
            });
            introStatsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

// Observe intro stats
const introStats = document.querySelector('.intro-stats');
if (introStats) {
    introStatsObserver.observe(introStats);
}
