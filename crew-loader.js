/* ============================================
   CREW PAGE - FIREBASE LOADER
   Simple and direct approach
   ============================================ */

console.log('🚀 Crew loader script started');

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDWHfIx6sKeyJOV5BxWJX_l0kN-WEIkSQo",
    authDomain: "tadb-9a59c.firebaseapp.com",
    databaseURL: "https://tadb-9a59c-default-rtdb.firebaseio.com",
    projectId: "tadb-9a59c",
    storageBucket: "tadb-9a59c.firebasestorage.app",
    messagingSenderId: "1039998624890",
    appId: "1:1039998624890:web:c0e5e0e5e5e5e5e5e5e5e5"
};

// Initialize Firebase when DOM is ready
document.addEventListener('DOMContentLoaded', async function() {
    console.log('📄 DOM loaded, initializing Firebase...');
    
    try {
        // Initialize Firebase
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
            console.log('✓ Firebase initialized');
        }
        
        const database = firebase.database();
        console.log('✓ Database reference created');
        
        // Load posts from Firebase
        console.log('📡 Loading posts from Firebase...');
        const snapshot = await database.ref('posts').once('value');
        const postsData = snapshot.val();
        
        if (!postsData) {
            console.log('⚠️ No posts found in Firebase');
            showNoDataMessage();
            return;
        }
        
        const posts = Object.values(postsData);
        console.log(`✓ Loaded ${posts.length} posts from Firebase`);
        
        // Extract artists from posts
        const artists = extractArtistsFromPosts(posts);
        console.log(`✓ Extracted ${artists.length} unique artists`);
        
        // Render artists grid
        renderArtistsGrid(artists);
        console.log('✓ Artists grid rendered');
        
        // Update stats
        updateStats(artists);
        
    } catch (error) {
        console.error('❌ Error:', error);
        showErrorMessage(error.message);
    }
});

// Extract unique artists from all posts
function extractArtistsFromPosts(posts) {
    const artistsMap = new Map();
    
    posts.forEach(post => {
        // Get cast array
        const castArray = post.cast || [];
        
        castArray.forEach(member => {
            const artistId = member.artistId || member.actorName;
            const artistName = member.actorName;
            const artistImage = member.actorImage;
            
            if (!artistId || !artistName) return;
            
            if (!artistsMap.has(artistId)) {
                artistsMap.set(artistId, {
                    id: artistId,
                    name: artistName,
                    image: artistImage || 'https://via.placeholder.com/300x300/0b4bcc/ffffff?text=No+Image',
                    characters: []
                });
            }
            
            const artist = artistsMap.get(artistId);
            artist.characters.push({
                characterName: member.characterName,
                animeTitle: post.title || 'Unknown Anime',
                characterImage: member.cardImage || member.characterImage,
                platformEntries: member.platformEntries || []
            });
        });
    });
    
    return Array.from(artistsMap.values());
}

// Render artists grid
function renderArtistsGrid(artists) {
    const castGrid = document.querySelector('.cast-grid');
    if (!castGrid) {
        console.error('❌ Cast grid element not found');
        return;
    }
    
    if (artists.length === 0) {
        showNoDataMessage();
        return;
    }
    
    castGrid.innerHTML = artists.map((artist, index) => `
        <div class="cast-card" data-index="${index}">
            <button class="cast-btn" onclick="showArtistModal(${index})">
                <div class="cast-icon">
                    <div class="cast-icon-bg"></div>
                    <img src="${artist.image}" alt="${artist.name}" onerror="this.src='https://via.placeholder.com/300x300/0b4bcc/ffffff?text=No+Image'">
                </div>
                <p class="cast-name">${artist.name}</p>
            </button>
        </div>
    `).join('');
    
    // Store artists data globally for modal
    window.crewArtists = artists;
}

// Show artist modal
function showArtistModal(index) {
    const artist = window.crewArtists[index];
    if (!artist) return;
    
    console.log('Opening modal for:', artist.name);
    
    // Update modal content
    const modal = document.getElementById('castModal');
    if (!modal) return;
    
    // Update artist info
    document.getElementById('modalName').textContent = artist.name;
    document.getElementById('modalCVName').textContent = artist.name;
    document.getElementById('modalImage').src = artist.image;
    document.getElementById('modalCardImage').src = artist.image;
    document.getElementById('worksCount').textContent = artist.characters.length;
    
    // Update dubbed characters list
    const charactersList = document.getElementById('dubbedCharactersList');
    if (charactersList) {
        charactersList.innerHTML = artist.characters.map(char => `
            <div class="dubbed-character-item">
                <img src="${char.characterImage || 'https://via.placeholder.com/100x100'}" alt="${char.characterName}">
                <div class="dubbed-character-info">
                    <h5>${char.characterName}</h5>
                    <p>${char.animeTitle}</p>
                </div>
            </div>
        `).join('');
    }
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal() {
    const modal = document.getElementById('castModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Update stats
function updateStats(artists) {
    const voiceArtistsCount = document.querySelector('.intro-stat-number[data-target="150"]');
    if (voiceArtistsCount) {
        voiceArtistsCount.textContent = artists.length;
        voiceArtistsCount.setAttribute('data-target', artists.length);
    }
}

// Show no data message
function showNoDataMessage() {
    const castGrid = document.querySelector('.cast-grid');
    if (castGrid) {
        castGrid.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem; grid-column: 1/-1;">No artists found. Add posts with cast data in admin panel.</p>';
    }
}

// Show error message
function showErrorMessage(message) {
    const castGrid = document.querySelector('.cast-grid');
    if (castGrid) {
        castGrid.innerHTML = `<p style="text-align: center; color: #f44336; padding: 2rem; grid-column: 1/-1;">Error loading data: ${message}</p>`;
    }
}

// Setup modal close handlers
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('castModal');
    if (!modal) return;
    
    // Close button
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    // Overlay click
    const overlay = modal.querySelector('.modal-overlay');
    if (overlay) {
        overlay.addEventListener('click', closeModal);
    }
});

console.log('✓ Crew loader script loaded');
