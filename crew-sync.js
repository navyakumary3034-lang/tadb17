/* ============================================
   CREW SYNC SYSTEM - Simplified Firebase Version
   Loads posts from Firebase Firestore and extracts artists
   ============================================ */

// Firebase Configuration (using Firestore like admin panel)
const firebaseConfig = {
    apiKey: "AIzaSyCl0DY5AYXBvJFyGWp2Kd6_o5bgRUFdfZ4",
    authDomain: "teluguanimedatabase.firebaseapp.com",
    projectId: "teluguanimedatabase",
    storageBucket: "teluguanimedatabase.firebasestorage.app",
    messagingSenderId: "580991127836",
    appId: "1:580991127836:web:a4f252d2e5e6b2eb256ad9",
    measurementId: "G-GJTPMETEEW"
};

// Global variables
let firebaseDB = null;
let firestoreFunctions = null;
window.POSTS_DATA = [];

// Initialize Firebase Firestore
async function initFirebase() {
    try {
        console.log('🔄 Initializing Firebase Firestore...');
        const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
        const { getFirestore, collection, getDocs } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
        
        const app = initializeApp(firebaseConfig);
        firebaseDB = getFirestore(app);
        firestoreFunctions = { collection, getDocs };
        
        console.log('✅ Firebase Firestore initialized');
        return true;
    } catch (error) {
        console.error('❌ Firebase initialization error:', error);
        return false;
    }
}

// Load posts from Firebase Firestore
async function loadPostsFromFirebase() {
    try {
        console.log('🔄 Loading posts from Firebase Firestore...');
        
        // Initialize Firebase first
        const initialized = await initFirebase();
        if (!initialized) {
            throw new Error('Firebase initialization failed');
        }
        
        // Load posts from Firestore
        const { collection, getDocs } = firestoreFunctions;
        const querySnapshot = await getDocs(collection(firebaseDB, 'posts'));
        
        console.log('📦 Query snapshot size:', querySnapshot.size);
        
        if (querySnapshot.empty) {
            console.warn('⚠️ No posts found in Firestore');
            showNoDataMessage();
            return [];
        }
        
        // Convert to array
        window.POSTS_DATA = [];
        querySnapshot.forEach((doc) => {
            window.POSTS_DATA.push({ 
                firebaseId: doc.id, 
                ...doc.data() 
            });
        });
        
        console.log('✅ Loaded', window.POSTS_DATA.length, 'posts from Firestore');
        console.log('📝 First post:', window.POSTS_DATA[0]);
        
        // Extract and display artists
        extractAndDisplayArtists();
        return window.POSTS_DATA;
        
    } catch (error) {
        console.error('❌ Error loading from Firebase:', error);
        console.error('Error details:', error.message);
        showErrorMessage(error.message);
        return [];
    }
}

function showNoDataMessage() {
    const castGrid = document.querySelector('.cast-grid');
    if (castGrid) {
        castGrid.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem; grid-column: 1/-1;">No posts found in Firebase. Add some posts first!</p>';
    }
}

function showErrorMessage(message) {
    const castGrid = document.querySelector('.cast-grid');
    if (castGrid) {
        castGrid.innerHTML = `<p style="text-align: center; color: #f00; padding: 2rem; grid-column: 1/-1;">Error: ${message}</p>`;
    }
}

// Extract artists from posts
function extractAndDisplayArtists() {
    const artistsMap = new Map();
    
    window.POSTS_DATA.forEach(post => {
        // Get cast array (voice artists)
        const castArray = post.castSection?.cast || post.cast || [];
        
        if (Array.isArray(castArray)) {
            castArray.forEach(member => {
                const artistId = member.artistId || member.actorName;
                const artistName = member.actorName || member.voiceActor;
                
                if (!artistId || !artistName) return;
                
                if (!artistsMap.has(artistId)) {
                    artistsMap.set(artistId, {
                        id: artistId,
                        name: artistName,
                        type: member.actorType || 'Voice Artist',
                        image: member.actorImage,
                        characters: [],
                        staffWorks: []
                    });
                }
                
                const artist = artistsMap.get(artistId);
                artist.characters.push({
                    characterName: member.characterName,
                    animeTitle: post.cardInfo?.title || post.title || 'Unknown',
                    characterImage: member.characterLogo || member.characterImage || member.cardImage,
                    platformEntries: member.platformEntries || []
                });
            });
        }
        
        // Get staff array
        const staffArray = post.staffSection?.staff || post.staff || [];
        
        if (Array.isArray(staffArray)) {
            staffArray.forEach(member => {
                const artistId = member.artistId || member.name;
                const artistName = member.name;
                
                if (!artistId || !artistName) return;
                
                if (!artistsMap.has(artistId)) {
                    artistsMap.set(artistId, {
                        id: artistId,
                        name: artistName,
                        type: member.type || 'Staff',
                        image: member.image,
                        characters: [],
                        staffWorks: []
                    });
                }
                
                const artist = artistsMap.get(artistId);
                artist.staffWorks.push({
                    role: member.role,
                    animeTitle: post.cardInfo?.title || post.title || 'Unknown',
                    platform: member.platform,
                    image: member.image,
                    seasonDetails: member.seasonDetails || []
                });
            });
        }
        
        // Get crew array
        const crewArray = post.crew || [];
        
        if (Array.isArray(crewArray)) {
            crewArray.forEach(member => {
                const artistId = member.name;
                const artistName = member.name;
                
                if (!artistId || !artistName) return;
                
                if (!artistsMap.has(artistId)) {
                    artistsMap.set(artistId, {
                        id: artistId,
                        name: artistName,
                        type: 'Crew',
                        image: member.avatar || member.projectImage,
                        characters: [],
                        staffWorks: []
                    });
                }
                
                const artist = artistsMap.get(artistId);
                artist.staffWorks.push({
                    role: member.role,
                    animeTitle: post.cardInfo?.title || post.title || 'Unknown',
                    platform: member.platform,
                    image: member.projectImage || member.projectLogo,
                    seasonDetails: member.seasonDetails || []
                });
            });
        }
    });
    
    const artists = Array.from(artistsMap.values());
    console.log('✅ Extracted', artists.length, 'unique artists (cast + staff + crew)');
    
    // Sort artists by total works (descending - highest first)
    artists.sort((a, b) => {
        const aWorks = (a.characters?.length || 0) + (a.staffWorks?.length || 0);
        const bWorks = (b.characters?.length || 0) + (b.staffWorks?.length || 0);
        return bWorks - aWorks; // Highest works first
    });
    
    console.log('✅ Artists sorted by total works');
    
    // Render artists grid
    renderArtistsGrid(artists);
}

// Render artists grid
function renderArtistsGrid(artists) {
    const castGrid = document.querySelector('.cast-grid');
    if (!castGrid) return;
    
    if (artists.length === 0) {
        castGrid.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem; grid-column: 1/-1;">No artists found. Add posts with cast data.</p>';
        return;
    }
    
    castGrid.innerHTML = artists.map((artist, index) => {
        const rank = index + 1;
        let rankClass = '';
        let rankBadge = '';
        
        // Add rank badges and classes for top 3
        if (rank === 1) {
            rankClass = 'rank-gold';
            rankBadge = '<div class="rank-badge rank-badge-gold">🥇 #1</div>';
        } else if (rank === 2) {
            rankClass = 'rank-silver';
            rankBadge = '<div class="rank-badge rank-badge-silver">🥈 #2</div>';
        } else if (rank === 3) {
            rankClass = 'rank-bronze';
            rankBadge = '<div class="rank-badge rank-badge-bronze">🥉 #3</div>';
        }
        
        return `
        <div class="cast-card ${rankClass}" data-index="${index}" onclick="openArtistModal(${index})">
            ${rankBadge}
            <button class="cast-btn">
                <div class="cast-icon">
                    <div class="cast-icon-bg"></div>
                    <img src="${artist.image || 'https://via.placeholder.com/300x300'}" alt="${artist.name}">
                </div>
                <p class="cast-name">${artist.name}</p>
            </button>
        </div>
    `;
    }).join('');
    
    // Store artists data globally
    window.ARTISTS_DATA = artists;
    
    // Update stats
    updateStats(artists);
    
    console.log('✅ Rendered', artists.length, 'artist cards with rankings');
}

// Open artist modal with character list
function openArtistModal(index) {
    const artist = window.ARTISTS_DATA[index];
    if (!artist) return;
    
    const modal = document.getElementById('castModal');
    if (!modal) return;
    
    console.log('🎭 Opening modal for artist:', artist.name);
    console.log('📝 Characters:', artist.characters);
    
    // Set artist info
    document.getElementById('modalName').textContent = artist.name;
    document.getElementById('modalRole').textContent = artist.type || 'Voice Artist';
    document.getElementById('modalCVName').textContent = `CV: ${artist.name}`;
    document.getElementById('modalImage').src = artist.image || 'https://via.placeholder.com/400x600';
    document.getElementById('modalCardImage').src = artist.image || 'https://via.placeholder.com/400x600';
    
    // Set works count (characters + staff works)
    const totalWorks = (artist.characters?.length || 0) + (artist.staffWorks?.length || 0);
    document.getElementById('worksCount').textContent = totalWorks;
    
    // Render dubbed characters list
    const dubbedList = document.getElementById('dubbedCharactersList');
    if (artist.characters && artist.characters.length > 0) {
        dubbedList.innerHTML = artist.characters.map((char, index) => `
            <div class="dubbed-character-item" onclick="openCharacterDetails(${index}, '${artist.name}')">
                <div class="dubbed-character-img-wrapper">
                    <img src="${char.characterImage || 'https://via.placeholder.com/100x100'}" alt="${char.characterName}" class="dubbed-character-img">
                    <img src="https://horimiya-anime.com/assets/img/main/btn_onair1.png" alt="Border" class="dubbed-character-border">
                </div>
                <div class="read-more-section">
                    <span class="read-more-text">Read More</span>
                    <img src="https://horimiya-anime.com/assets/img/staffcast/icon_cmnt.svg" alt="Info" class="read-more-icon">
                </div>
            </div>
        `).join('');
        
        // Store current artist characters for modal
        window.currentArtistCharacters = artist.characters;
        window.currentArtistName = artist.name;
    } else {
        dubbedList.innerHTML = '<p style="color: #666; text-align: center; padding: 1rem;">No characters dubbed yet</p>';
    }
    
    // Render staff works section
    const staffSection = document.querySelector('.staff-works-section');
    const staffWorksList = document.getElementById('staffWorksList');
    
    if (artist.staffWorks && artist.staffWorks.length > 0) {
        staffSection.style.display = 'block';
        staffWorksList.innerHTML = artist.staffWorks.map((work, index) => `
            <div class="staff-work-item" onclick="openStaffWorkDetails(${index})">
                <div class="staff-work-img-wrapper">
                    <img src="${work.image || 'https://via.placeholder.com/100x100'}" alt="${work.role}" class="staff-work-img">
                    <img src="https://horimiya-anime.com/assets/img/main/btn_onair1.png" alt="Border" class="staff-work-border">
                </div>
                <div class="read-more-section">
                    <span class="read-more-text">Read More</span>
                    <img src="https://horimiya-anime.com/assets/img/staffcast/icon_cmnt.svg" alt="Info" class="read-more-icon">
                </div>
            </div>
        `).join('');
        
        // Store current staff works for modal
        window.currentStaffWorks = artist.staffWorks;
    } else {
        staffSection.style.display = 'none';
    }
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    console.log('✅ Artist modal opened');
}

// Open character details modal
function openCharacterDetails(index, artistName) {
    const char = window.currentArtistCharacters[index];
    if (!char) return;
    
    const modal = document.getElementById('characterDetailsModal');
    if (!modal) return;
    
    console.log('🎭 Opening character details:', char.characterName);
    
    // Set character image
    const charImage = document.getElementById('charDetailsImage');
    if (charImage) {
        charImage.src = char.characterImage || 'https://via.placeholder.com/150x150';
    }
    
    // Set character name
    const charName = document.getElementById('charDetailsName');
    if (charName) {
        charName.textContent = char.characterName;
    }
    
    // Set anime title
    const charAnime = document.getElementById('charDetailsAnime');
    if (charAnime) {
        charAnime.textContent = char.animeTitle;
    }
    
    // Set voice actor
    const charCV = document.getElementById('charDetailsCV');
    if (charCV) {
        charCV.textContent = `CV: ${artistName}`;
    }
    
    // Show modal
    modal.classList.add('active');
    
    console.log('✅ Character details modal opened');
}

// Open staff work details modal
function openStaffWorkDetails(index) {
    const work = window.currentStaffWorks[index];
    if (!work) return;
    
    const modal = document.getElementById('staffModal');
    if (!modal) return;
    
    console.log('🎭 Opening staff work details:', work.role);
    
    // Set role
    const staffRole = document.getElementById('staffModalRole');
    if (staffRole) {
        staffRole.textContent = work.role;
    }
    
    // Set anime title as name
    const staffName = document.getElementById('staffModalName');
    if (staffName) {
        staffName.textContent = work.animeTitle;
    }
    
    // Set platform and season details
    const staffBody = document.getElementById('staffModalBody');
    if (staffBody) {
        let detailsHTML = '';
        
        if (work.platform) {
            detailsHTML += `<p><strong>Platform:</strong> ${work.platform}</p>`;
        }
        
        if (work.seasonDetails && work.seasonDetails.length > 0) {
            detailsHTML += '<p><strong>Seasons:</strong></p><ul>';
            work.seasonDetails.forEach(season => {
                detailsHTML += `<li>${season.season} - ${season.platform} (${season.year})</li>`;
            });
            detailsHTML += '</ul>';
        }
        
        staffBody.innerHTML = detailsHTML || '<p>No additional details available.</p>';
    }
    
    // Show modal
    modal.classList.add('active');
    
    console.log('✅ Staff work details modal opened');
}

// Update stats
function updateStats(artists) {
    const voiceArtistsCount = document.querySelector('.intro-stat-number[data-target="150"]');
    if (voiceArtistsCount) {
        voiceArtistsCount.textContent = artists.length;
        voiceArtistsCount.setAttribute('data-target', artists.length);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Crew page initializing...');
    await loadPostsFromFirebase();
});

// Initialize modal close handlers
document.addEventListener('DOMContentLoaded', () => {
    // Close modal on close button click
    const closeButtons = document.querySelectorAll('.modal-close');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                modal.classList.remove('active');
            });
            document.body.style.overflow = '';
        });
    });
    
    // Close modal on overlay click
    const overlays = document.querySelectorAll('.modal-overlay');
    overlays.forEach(overlay => {
        overlay.addEventListener('click', () => {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                modal.classList.remove('active');
            });
            document.body.style.overflow = '';
        });
    });
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                modal.classList.remove('active');
            });
            document.body.style.overflow = '';
        }
    });
});
