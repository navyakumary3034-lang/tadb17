/* ============================================
   ADMIN DASHBOARD - WITH FIREBASE INTEGRATION
   Automatically syncs to Firebase
   ============================================ */

// ============================================
// FIREBASE CONFIGURATION
// ============================================

// Your Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyCl0DY5AYXBvJFyGWp2Kd6_o5bgRUFdfZ4",
    authDomain: "teluguanimedatabase.firebaseapp.com",
    projectId: "teluguanimedatabase",
    storageBucket: "teluguanimedatabase.firebasestorage.app",
    messagingSenderId: "580991127836",
    appId: "1:580991127836:web:a4f252d2e5e6b2eb256ad9",
    measurementId: "G-GJTPMETEEW"
};

// Firebase variables
let firebaseApp = null;
let firebaseDB = null;
let firebaseEnabled = false;

// Initialize Firebase
async function initFirebase() {
    try {
        // Dynamically import Firebase
        const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
        const { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, getDocs } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
        
        firebaseApp = initializeApp(firebaseConfig);
        firebaseDB = getFirestore(firebaseApp);
        firebaseEnabled = true;
        
        // Store Firestore functions globally
        window.firestoreFunctions = { collection, addDoc, updateDoc, deleteDoc, doc, getDocs };
        
        console.log('✓ Firebase initialized');
        showFirebaseStatus('connected');
        return true;
    } catch (error) {
        console.warn('⚠️ Firebase not available:', error);
        firebaseEnabled = false;
        showFirebaseStatus('disabled');
        return false;
    }
}

// Show Firebase status
function showFirebaseStatus(status) {
    const statusEl = document.getElementById('firebaseStatus');
    if (!statusEl) return;
    
    if (status === 'connected') {
        statusEl.innerHTML = `
            <div style="padding: 0.75rem; background: #d4edda; border: 2px solid #28a745; color: #155724; margin-bottom: 1rem;">
                <i class="fas fa-check-circle"></i> <strong>Firebase Connected</strong> - Data will auto-sync
            </div>
        `;
    } else if (status === 'disabled') {
        statusEl.innerHTML = `
            <div style="padding: 0.75rem; background: #fff3cd; border: 2px solid #ffc107; color: #856404; margin-bottom: 1rem;">
                <i class="fas fa-exclamation-triangle"></i> <strong>Firebase Disabled</strong> - Using localStorage only
            </div>
        `;
    }
}

// Save to Firebase
async function saveToFirebase(collectionName, data) {
    if (!firebaseEnabled || !firebaseDB) return null;
    
    try {
        const { collection, addDoc } = window.firestoreFunctions;
        const docRef = await addDoc(collection(firebaseDB, collectionName), {
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        console.log(`✓ Saved to Firebase: ${collectionName}/${docRef.id}`);
        return docRef.id;
    } catch (error) {
        console.error('Firebase save error:', error);
        return null;
    }
}

// Update in Firebase
async function updateInFirebase(collectionName, docId, data) {
    if (!firebaseEnabled || !firebaseDB || !docId) return false;
    
    try {
        const { doc, updateDoc } = window.firestoreFunctions;
        await updateDoc(doc(firebaseDB, collectionName, docId), {
            ...data,
            updatedAt: new Date().toISOString()
        });
        console.log(`✓ Updated in Firebase: ${collectionName}/${docId}`);
        return true;
    } catch (error) {
        console.error('Firebase update error:', error);
        return false;
    }
}

// Delete from Firebase
async function deleteFromFirebase(collectionName, docId) {
    if (!firebaseEnabled || !firebaseDB || !docId) return false;
    
    try {
        const { doc, deleteDoc } = window.firestoreFunctions;
        await deleteDoc(doc(firebaseDB, collectionName, docId));
        console.log(`✓ Deleted from Firebase: ${collectionName}/${docId}`);
        return true;
    } catch (error) {
        console.error('Firebase delete error:', error);
        return false;
    }
}

// ============================================
// GLOBAL VARIABLES
// ============================================

let currentEditingId = null;
let currentEditingArtistId = null;
let postsData = [];
let artistsData = [];

// Counters for dynamic items
let tickerCounter = 0;
let castCounter = 0;
let staffCounter = 0;
let crewCounter = 0;
let dubbingCounter = 0;
let seasonCounter = 0;
let platformCounter = 0;
let trailerCounter = 0;
let reviewVideoCounter = 0;
let malSeasonCount = 1;

// ============================================
// INITIALIZATION
// ============================================

console.log('Admin.js loaded successfully');

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Admin page loading...');
    
    try {
        // Initialize Firebase first
        console.log('⏳ Initializing Firebase...');
        await initFirebase();
        console.log('✅ Firebase initialization complete');
        
        // Initialize UI
        console.log('⏳ Initializing UI...');
        initializeUI();
        initializeTheme();
        
        // Load artists
        console.log('⏳ Loading artists...');
        await loadArtistsFromLocalStorage();
        loadArtistsTable();
        
        // Load posts from Firebase
        console.log('⏳ Loading posts from Firebase...');
        await loadPostsFromFirebase();
        console.log('✅ Posts loaded, count:', postsData.length);
        
        // Update UI
        loadPostsTable();
        updateStats();
        loadAllHistoryIntoDatalists();
        
        console.log('✅ Admin page initialization complete!');
    } catch (error) {
        console.error('❌ Error during initialization:', error);
        alert('Error loading admin page. Check console for details.');
    }
});

// ============================================
// UI INITIALIZATION
// ============================================

function initializeUI() {
    console.log('initializeUI called');
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');
    const closeSidebar = document.getElementById('closeSidebar');
    
    // Menu toggle
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
    
    if (closeSidebar) {
        closeSidebar.addEventListener('click', () => {
            sidebar.classList.remove('active');
        });
    }
    
    // Section switching
    const navItems = document.querySelectorAll('.nav-item');
    console.log('Found nav items:', navItems.length);
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            console.log('Switching to section:', section);
            switchSection(section);
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Close sidebar on mobile
            sidebar.classList.remove('active');
        });
    });
    console.log('initializeUI complete');
}

// Switch between sections
function switchSection(section) {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(s => s.classList.remove('active'));
    
    const targetSection = document.getElementById(`${section}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update page title
    const pageTitle = document.getElementById('pageTitle');
    if (section === 'artists') {
        pageTitle.textContent = 'Artists Management';
    } else if (section === 'posts') {
        pageTitle.textContent = 'Posts Management';
    }
}

// ============================================
// THEME MANAGEMENT
// ============================================

function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    
    // Load saved theme (default light)
    const savedTheme = localStorage.getItem('adminTheme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (themeIcon) themeIcon.className = 'fas fa-sun';
    } else {
        document.body.classList.remove('dark-theme');
        if (themeIcon) themeIcon.className = 'fas fa-moon';
    }
    
    // Toggle theme
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const isDark = document.body.classList.contains('dark-theme');
            
            if (themeIcon) {
                themeIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
            }
            
            localStorage.setItem('adminTheme', isDark ? 'dark' : 'light');
        });
    }
}

// ============================================
// LOCAL STORAGE MANAGEMENT
// ============================================

function loadPostsFromLocalStorage() {
    const saved = localStorage.getItem('tadb_posts');
    if (saved) {
        try {
            postsData = JSON.parse(saved);
        } catch (e) {
            console.error('Error loading posts:', e);
            postsData = [];
        }
    }
}

// Load posts from Firebase
async function loadPostsFromFirebase() {
    if (!firebaseEnabled || !firebaseDB) {
        console.log('⚠️ Firebase not available, loading from localStorage');
        loadPostsFromLocalStorage();
        return;
    }
    
    try {
        console.log('🔄 Loading posts from Firebase...');
        const { collection, getDocs } = window.firestoreFunctions;
        const querySnapshot = await getDocs(collection(firebaseDB, 'posts'));
        
        const firebasePosts = [];
        querySnapshot.forEach((doc) => {
            firebasePosts.push({ 
                firebaseId: doc.id, 
                ...doc.data() 
            });
        });
        
        console.log('📦 Firebase posts loaded:', firebasePosts.length);
        
        if (firebasePosts.length > 0) {
            postsData = firebasePosts;
            savePostsToLocalStorage(); // Sync to localStorage
            console.log(`✅ Loaded ${firebasePosts.length} posts from Firebase`);
        } else {
            console.log('⚠️ No posts in Firebase, loading from localStorage');
            loadPostsFromLocalStorage();
        }
    } catch (error) {
        console.error('❌ Error loading posts from Firebase:', error);
        console.log('⚠️ Falling back to localStorage');
        loadPostsFromLocalStorage();
    }
}

// Manual reload function
async function reloadPostsFromFirebase() {
    try {
        console.log('🔄 Manual reload triggered...');
        await loadPostsFromFirebase();
        loadPostsTable();
        updateStats();
        
        console.log('✅ Reload complete, posts count:', postsData.length);
        alert(`✅ Loaded ${postsData.length} posts from Firebase!`);
    } catch (error) {
        console.error('❌ Error reloading:', error);
        alert('Error reloading posts: ' + error.message);
    }
}

function savePostsToLocalStorage() {
    localStorage.setItem('tadb_posts', JSON.stringify(postsData));
}

// ============================================
// STATS UPDATE
// ============================================

function updateStats() {
    const totalPostsEl = document.getElementById('totalPosts');
    if (totalPostsEl) totalPostsEl.textContent = postsData.length;
}

// ============================================
// POSTS MANAGEMENT
// ============================================

function showPostForm() {
    document.getElementById('postForm').style.display = 'block';
    clearPostForm();
    autoGeneratePostId();
}

function hidePostForm() {
    document.getElementById('postForm').style.display = 'none';
    clearPostForm();
}

function clearPostForm() {
    // Clear Post ID & Card Info fields
    document.getElementById('postId').value = '';
    document.getElementById('cardTitle').value = '';
    document.getElementById('cardPosterImage').value = '';
    document.getElementById('cardYearBadge').value = '';
    document.getElementById('cardSeasonBadge').value = '';
    document.getElementById('logoUrl').value = '';
    
    // Clear Story Section
    document.getElementById('storyText').value = '';
    
    // Clear dynamic containers
    document.getElementById('tickerContainer').innerHTML = '';
    document.getElementById('castContainer').innerHTML = '';
    document.getElementById('staffContainer').innerHTML = '';
    document.getElementById('crewContainer').innerHTML = '';
    document.getElementById('dubbingContainer').innerHTML = '';
    document.getElementById('reviewVideosContainer').innerHTML = '';
    document.getElementById('seasonsContainer').innerHTML = '';
    document.getElementById('platformsContainer').innerHTML = '';
    document.getElementById('trailersContainer').innerHTML = '';
    document.getElementById('introSeasonsContainer').innerHTML = '';
    
    // Reset counters
    tickerCounter = 0;
    castCounter = 0;
    staffCounter = 0;
    crewCounter = 0;
    dubbingCounter = 0;
    seasonCounter = 0;
    platformCounter = 0;
    trailerCounter = 0;
    reviewVideoCounter = 0;
    introSeasonCounter = 0;
    
    currentEditingId = null;
}

// Auto-generate Post ID
function autoGeneratePostId() {
    if (currentEditingId) return;
    
    let maxId = 0;
    postsData.forEach(post => {
        const id = parseInt(post.id);
        if (!isNaN(id) && id > maxId) {
            maxId = id;
        }
    });
    
    const nextId = maxId + 1;
    document.getElementById('postId').value = nextId;
    
    const suggestionEl = document.getElementById('postIdSuggestion');
    if (suggestionEl) {
        suggestionEl.textContent = `✅ Next available ID: ${nextId}`;
        suggestionEl.style.color = 'var(--accent-yellow)';
    }
}

// Save Post
async function savePost() {
    const id = document.getElementById('postId').value;
    const title = document.getElementById('cardTitle').value;
    
    if (!id || !title) {
        alert('Please fill in Post ID and Card Title!');
        return;
    }
    
    console.log('💾 Saving post...');
    const postData = collectPostData();
    console.log('📦 Collected post data:', postData);
    
    // Check if editing or creating new
    const existingIndex = postsData.findIndex(p => p.postId == id);
    if (existingIndex >= 0) {
        const firebaseId = postsData[existingIndex].firebaseId;
        console.log('✏️ Updating existing post, Firebase ID:', firebaseId);
        
        postsData[existingIndex] = { ...postData, firebaseId };
        
        // Update in Firebase
        if (firebaseId) {
            console.log('🔄 Updating in Firebase...');
            const updated = await updateInFirebase('posts', firebaseId, postData);
            console.log('✅ Firebase update result:', updated);
        } else {
            console.warn('⚠️ No Firebase ID found, cannot update Firebase');
        }
        
        alert('Post updated successfully!');
    } else {
        console.log('➕ Creating new post...');
        // Save to Firebase first
        const firebaseId = await saveToFirebase('posts', postData);
        console.log('✅ Firebase ID:', firebaseId);
        
        // Add new post with Firebase ID
        postsData.push({ ...postData, firebaseId });
        alert('Post created successfully!' + (firebaseId ? ' (Synced to Firebase)' : ''));
    }
    
    savePostsToLocalStorage();
    loadPostsTable();
    updateStats();
    hidePostForm();
    
    console.log('✅ Save complete!');
}

// Copy Post JSON to Clipboard
function copyPostJSON() {
    const id = document.getElementById('postId').value;
    const title = document.getElementById('cardTitle').value;
    
    if (!id || !title) {
        alert('Please fill in Post ID and Card Title first!');
        return;
    }
    
    const postData = collectPostData();
    const jsonString = JSON.stringify(postData, null, 2);
    
    // Copy to clipboard
    navigator.clipboard.writeText(jsonString).then(() => {
        alert('✅ Post JSON copied to clipboard!\n\nYou can now paste it into post-data.json file.');
    }).catch(err => {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = jsonString;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('✅ Post JSON copied to clipboard!\n\nYou can now paste it into post-data.json file.');
    });
}

// Collect all post data from form
function collectPostData() {
    const cardTitle = document.getElementById('cardTitle').value;
    const logoUrl = document.getElementById('logoUrl').value;
    
    const postData = {
        postId: parseInt(document.getElementById('postId').value),
        cardInfo: {
            title: cardTitle,
            posterImage: document.getElementById('cardPosterImage').value,
            yearBadge: document.getElementById('cardYearBadge').value,
            seasonBadge: document.getElementById('cardSeasonBadge').value
        },
        sidebar: {
            logo: logoUrl // Logo for sidebar
        },
        introductionSection: {
            logo: logoUrl, // Same logo for introduction section
            mainTitle: cardTitle, // Automatically use the same title from cardInfo
            seasons: [] // Will be filled below
        },
        title: cardTitle, // Using same title
        year: document.getElementById('cardYearBadge').value, // Using same year
        tickerItems: [],
        cast: [],
        staff: [],
        crew: [],
        dubbingStudios: [],
        reviewVideos: [],
        seasons: [],
        platforms: [],
        trailers: []
    };
    
    // Collect ticker items
    document.querySelectorAll('#tickerContainer .dynamic-item').forEach(item => {
        postData.tickerItems.push({
            text: item.querySelector('.ticker-text').value,
            link: item.querySelector('.ticker-link').value
        });
    });
    
    // Collect cast members
    document.querySelectorAll('#castContainer .dynamic-item').forEach(item => {
        const platformEntries = [];
        item.querySelectorAll('.cast-platform-entries-container .cast-platform-entry').forEach(entry => {
            platformEntries.push({
                platform: entry.querySelector('.cast-platform').value,
                season: entry.querySelector('.cast-season').value,
                year: entry.querySelector('.cast-year').value
            });
        });
        
        postData.cast.push({
            artistId: item.querySelector('.cast-artistId').value,
            actorName: item.querySelector('.cast-actorName').value,
            actorType: item.querySelector('.cast-actorType').value,
            characterName: item.querySelector('.cast-characterName').value,
            actorImage: item.querySelector('.cast-actorImage').value,
            characterImage: item.querySelector('.cast-characterImage').value,
            cardImage: item.querySelector('.cast-characterImage').value,
            characterImageHidden: item.querySelector('.cast-characterImageHidden').value,
            characterLogo: item.querySelector('.cast-characterLogo').value,
            platformEntries: platformEntries
        });
    });
    
    // Collect staff members
    document.querySelectorAll('#staffContainer .dynamic-item').forEach(item => {
        const seasonDetails = [];
        item.querySelectorAll('.staff-season-details-container .season-detail-row').forEach(row => {
            seasonDetails.push({
                season: row.querySelector('.staff-season-name').value,
                platform: row.querySelector('.staff-season-platform').value,
                year: row.querySelector('.staff-season-year').value
            });
        });
        
        postData.staff.push({
            artistId: item.querySelector('.staff-artistId').value,
            name: item.querySelector('.staff-name').value,
            type: item.querySelector('.staff-type').value,
            role: item.querySelector('.staff-role').value,
            platform: item.querySelector('.staff-platform').value,
            image: item.querySelector('.staff-image').value,
            seasonDetails: seasonDetails,
            description: item.querySelector('.staff-description').value
        });
    });
    
    // Collect crew members
    document.querySelectorAll('#crewContainer .dynamic-item').forEach(item => {
        const seasonDetails = [];
        item.querySelectorAll('.crew-season-details-container .season-detail-row').forEach(row => {
            seasonDetails.push({
                season: row.querySelector('.crew-season-name').value,
                platform: row.querySelector('.crew-season-platform').value,
                year: row.querySelector('.crew-season-year').value
            });
        });
        
        postData.crew.push({
            name: item.querySelector('.crew-name').value,
            role: item.querySelector('.crew-role').value,
            platform: item.querySelector('.crew-platform').value,
            avatar: item.querySelector('.crew-avatar').value,
            projectImage: item.querySelector('.crew-projectImage').value,
            projectLogo: item.querySelector('.crew-projectLogo').value,
            seasonDetails: seasonDetails,
            description: item.querySelector('.crew-description').value
        });
    });
    
    // Collect dubbing studios
    document.querySelectorAll('#dubbingContainer .dynamic-item').forEach(item => {
        postData.dubbingStudios.push({
            name: item.querySelector('.dubbing-name').value,
            role: item.querySelector('.dubbing-role').value,
            platform: item.querySelector('.dubbing-platform').value,
            location: item.querySelector('.dubbing-location').value,
            avatar: item.querySelector('.dubbing-avatar').value,
            projectImage: item.querySelector('.dubbing-projectImage').value,
            projectLogo: item.querySelector('.dubbing-projectLogo').value,
            seasons: item.querySelector('.dubbing-seasons').value,
            description: item.querySelector('.dubbing-description').value
        });
    });
    
    // Collect review videos
    document.querySelectorAll('#reviewVideosContainer .dynamic-item').forEach(item => {
        postData.reviewVideos.push({
            title: item.querySelector('.reviewVideo-title').value,
            description: item.querySelector('.reviewVideo-description').value,
            videoId: item.querySelector('.reviewVideo-videoId').value
        });
    });
    
    // Collect seasons
    document.querySelectorAll('#seasonsContainer .dynamic-item').forEach(item => {
        postData.seasons.push({
            seasonNumber: item.querySelector('.season-seasonNumber').value,
            type: item.querySelector('.season-type').value,
            studio: item.querySelector('.season-studio').value,
            episodes: item.querySelector('.season-episodes').value,
            duration: item.querySelector('.season-duration').value,
            releaseDate: item.querySelector('.season-releaseDate').value,
            status: item.querySelector('.season-status').value,
            synopsis: item.querySelector('.season-synopsis').value,
            spoilerAlert: item.querySelector('.season-spoilerAlert').value,
            telugu: {
                studio: item.querySelector('.season-telugu-studio').value,
                format: item.querySelector('.season-telugu-format').value,
                premiereDate: item.querySelector('.season-telugu-premiereDate').value,
                status: item.querySelector('.season-telugu-status').value,
                language: item.querySelector('.season-telugu-language').value
            }
        });
    });
    
    // Collect platforms for "Where to Watch" section
    const platformsArray = [];
    document.querySelectorAll('#platformsContainer .dynamic-item').forEach(item => {
        platformsArray.push({
            name: item.querySelector('.platform-name').value,
            link: item.querySelector('.platform-link').value
        });
    });
    
    // Add to platformSection
    postData.platformSection = {
        platforms: platformsArray
    };
    
    // Collect trailers
    document.querySelectorAll('#trailersContainer .dynamic-item').forEach(item => {
        postData.trailers.push({
            title: item.querySelector('.trailer-title').value,
            description: item.querySelector('.trailer-description').value,
            videoId: item.querySelector('.trailer-videoId').value
        });
    });
    
    // Collect introduction seasons
    document.querySelectorAll('#introSeasonsContainer .dynamic-item').forEach(item => {
        const genresText = item.querySelector('.intro-season-genres').value;
        const genresArray = genresText ? genresText.split(',').map(g => g.trim()) : [];
        
        postData.introductionSection.seasons.push({
            title: item.querySelector('.intro-season-title').value,
            year: item.querySelector('.intro-season-year').value,
            episodes: item.querySelector('.intro-season-episodes').value,
            format: item.querySelector('.intro-season-format').value,
            duration: item.querySelector('.intro-season-duration').value,
            status: item.querySelector('.intro-season-status').value,
            genres: genresArray,
            rating: item.querySelector('.intro-season-rating').value,
            studio: item.querySelector('.intro-season-studio').value,
            language: item.querySelector('.intro-season-language').value,
            imdbRating: item.querySelector('.intro-season-imdbRating').value
        });
    });
    
    // Collect story section
    const storyText = document.getElementById('storyText').value;
    if (storyText) {
        postData.storySection = {
            text: storyText
        };
    }
    
    return postData;
}

// Load Posts Table
function loadPostsTable() {
    const tbody = document.getElementById('postsTableBody');
    
    console.log('📊 Loading posts table, total posts:', postsData.length);
    
    if (postsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No posts yet. Create your first post!</td></tr>';
        return;
    }
    
    tbody.innerHTML = postsData.map(post => {
        console.log('📝 Post:', post.postId, post.cardInfo?.title || post.title);
        return `
        <tr>
            <td><strong>${post.postId}</strong></td>
            <td><strong>${post.cardInfo?.title || post.title || '-'}</strong></td>
            <td>${post.cardInfo?.yearBadge || post.year || '-'}</td>
            <td>
                <button class="btn-primary" onclick="editPost(${post.postId})" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deletePost(${post.postId})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `;
    }).join('');
    
    console.log('✅ Posts table loaded successfully');
}

// Search Posts
function searchPosts() {
    const searchInput = document.getElementById('postSearchInput');
    const searchResults = document.getElementById('postSearchResults');
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (!searchTerm) {
        loadPostsTable();
        searchResults.textContent = '';
        return;
    }
    
    const filteredPosts = postsData.filter(post => {
        const id = post.id ? post.id.toString() : '';
        const title = post.title ? post.title.toLowerCase() : '';
        return id.includes(searchTerm) || title.includes(searchTerm);
    });
    
    if (filteredPosts.length === 0) {
        searchResults.innerHTML = '<span style="color: #dc3545;">⚠️ No posts found</span>';
    } else {
        searchResults.innerHTML = `<span style="color: var(--accent-yellow);">✓ Found ${filteredPosts.length} post(s)</span>`;
    }
    
    const tbody = document.getElementById('postsTableBody');
    
    if (filteredPosts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No posts found matching your search.</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredPosts.map(post => `
        <tr>
            <td><strong>${post.id}</strong></td>
            <td><strong>${post.title}</strong></td>
            <td>${post.year || '-'}</td>
            <td>${post.rating || '-'}</td>
            <td>
                <button class="btn-primary" onclick="editPost(${post.id})" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deletePost(${post.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

function clearPostSearch() {
    document.getElementById('postSearchInput').value = '';
    document.getElementById('postSearchResults').textContent = '';
    loadPostsTable();
}

// Edit Post
function editPost(id) {
    const post = postsData.find(p => p.postId == id);
    if (!post) {
        alert('Post not found!');
        return;
    }
    
    console.log('📝 Editing post:', post);
    console.log('📝 Story section data:', post.storySection);
    
    // Show form WITHOUT clearing it
    document.getElementById('postForm').style.display = 'block';
    
    setTimeout(() => {
        // Fill Post ID & Card Info
        const postIdField = document.getElementById('postId');
        
        if (postIdField) {
            postIdField.value = post.postId || '';
            console.log('✓ Post ID field found and set to:', post.postId);
        } else {
            console.error('❌ Post ID field NOT FOUND!');
        }
        
        console.log('✓ Post ID set to:', post.postId);
        
        document.getElementById('cardTitle').value = post.cardInfo?.title || '';
        document.getElementById('cardPosterImage').value = post.cardInfo?.posterImage || '';
        document.getElementById('cardYearBadge').value = post.cardInfo?.yearBadge || '';
        document.getElementById('cardSeasonBadge').value = post.cardInfo?.seasonBadge || '';
        document.getElementById('logoUrl').value = post.sidebar?.logo || post.introductionSection?.logo || '';
        
        // Sidebar (auto-filled)
        document.getElementById('sidebarLogo').value = post.sidebar?.logo || '';
        
        // Introduction Section (auto-filled)
        document.getElementById('introLogo').value = post.introductionSection?.logo || '';
        document.getElementById('introMainTitle').value = post.introductionSection?.mainTitle || '';
        
        // Clear and load introduction seasons
        document.getElementById('introSeasonsContainer').innerHTML = '';
        introSeasonCounter = 0;
        if (post.introductionSection?.seasons && post.introductionSection.seasons.length > 0) {
            post.introductionSection.seasons.forEach(season => {
                addIntroSeason();
                const items = document.querySelectorAll('#introSeasonsContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.intro-season-title').value = season.title || '';
                lastItem.querySelector('.intro-season-year').value = season.year || '';
                lastItem.querySelector('.intro-season-episodes').value = season.episodes || '';
                lastItem.querySelector('.intro-season-format').value = season.format || '';
                lastItem.querySelector('.intro-season-duration').value = season.duration || '';
                lastItem.querySelector('.intro-season-status').value = season.status || '';
                lastItem.querySelector('.intro-season-genres').value = Array.isArray(season.genres) ? season.genres.join(', ') : '';
                lastItem.querySelector('.intro-season-rating').value = season.rating || '';
                lastItem.querySelector('.intro-season-studio').value = season.studio || '';
                lastItem.querySelector('.intro-season-language').value = season.language || '';
                lastItem.querySelector('.intro-season-imdbRating').value = season.imdbRating || '';
            });
        }
        
        // Fill Story Section
        const storyTextValue = post.storySection?.text || '';
        const storyTextField = document.getElementById('storyText');
        
        if (storyTextField) {
            storyTextField.value = storyTextValue;
            console.log('✓ Story text field found and set');
            console.log('✓ Story text length:', storyTextValue.length);
            console.log('✓ Story text preview:', storyTextValue ? storyTextValue.substring(0, 100) + '...' : '(empty)');
        } else {
            console.error('❌ Story text field NOT FOUND!');
        }
        
        console.log('✓ Full story section data:', post.storySection);
        
        // Clear and load cast members
        document.getElementById('castContainer').innerHTML = '';
        castCounter = 0;
        if (post.cast && post.cast.length > 0) {
            post.cast.forEach(member => {
                addCastMember();
                const items = document.querySelectorAll('#castContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.cast-artistId').value = member.artistId || '';
                lastItem.querySelector('.cast-actorName').value = member.actorName || '';
                lastItem.querySelector('.cast-actorType').value = member.actorType || '';
                lastItem.querySelector('.cast-characterName').value = member.characterName || '';
                lastItem.querySelector('.cast-actorImage').value = member.actorImage || '';
                lastItem.querySelector('.cast-characterImage').value = member.characterImage || '';
                lastItem.querySelector('.cast-characterImageHidden').value = member.characterImageHidden || '';
                lastItem.querySelector('.cast-characterLogo').value = member.characterLogo || '';
                
                // Load platform entries
                if (member.platformEntries && member.platformEntries.length > 0) {
                    const container = lastItem.querySelector('.cast-platform-entries-container');
                    // Clear default entry
                    container.innerHTML = '';
                    member.platformEntries.forEach((entry) => {
                        const entryDiv = document.createElement('div');
                        entryDiv.className = 'cast-platform-entry';
                        entryDiv.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.75rem; margin-bottom: 0.75rem; padding: 0.75rem; background: var(--card-bg); border-radius: 6px;';
                        entryDiv.innerHTML = `
                            <div>
                                <label style="font-size: 0.85rem; color: var(--text-secondary);">Platform</label>
                                <input type="text" class="cast-platform" placeholder="Crunchyroll" value="${entry.platform || ''}" style="margin-top: 0.25rem;">
                            </div>
                            <div>
                                <label style="font-size: 0.85rem; color: var(--text-secondary);">Season</label>
                                <input type="text" class="cast-season" placeholder="Fall" value="${entry.season || ''}" style="margin-top: 0.25rem;">
                            </div>
                            <div>
                                <label style="font-size: 0.85rem; color: var(--text-secondary);">Year</label>
                                <input type="text" class="cast-year" placeholder="2024" value="${entry.year || ''}" style="margin-top: 0.25rem;">
                            </div>
                            <div style="display: flex; align-items: flex-end;">
                                <button type="button" class="btn-danger" onclick="removeCastPlatformEntry(this)" style="padding: 0.5rem 0.8rem; height: fit-content;">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `;
                        container.appendChild(entryDiv);
                    });
                }
            });
        }
        
        // Clear and load staff members
        document.getElementById('staffContainer').innerHTML = '';
        staffCounter = 0;
        if (post.staff && post.staff.length > 0) {
            post.staff.forEach(member => {
                addStaffMember();
                const items = document.querySelectorAll('#staffContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.staff-artistId').value = member.artistId || '';
                lastItem.querySelector('.staff-name').value = member.name || '';
                lastItem.querySelector('.staff-type').value = member.type || '';
                lastItem.querySelector('.staff-role').value = member.role || '';
                lastItem.querySelector('.staff-platform').value = member.platform || '';
                lastItem.querySelector('.staff-image').value = member.image || '';
                lastItem.querySelector('.staff-description').value = member.description || '';
                
                // Load season details
                if (member.seasonDetails && member.seasonDetails.length > 0) {
                    const container = lastItem.querySelector('.staff-season-details-container');
                    container.innerHTML = '';
                    member.seasonDetails.forEach((detail, index) => {
                        if (index === 0) {
                            const row = document.createElement('div');
                            row.className = 'season-detail-row';
                            row.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center;';
                            row.innerHTML = `
                                <input type="text" class="staff-season-name" placeholder="Season 1" value="${detail.season || ''}">
                                <input type="text" class="staff-season-platform" placeholder="Platform" value="${detail.platform || ''}">
                                <input type="text" class="staff-season-year" placeholder="Year" value="${detail.year || ''}">
                                <button type="button" class="btn-success" onclick="addStaffSeasonDetail(this)" style="padding: 0.5rem 1rem;">
                                    <i class="fas fa-plus"></i>
                                </button>
                            `;
                            container.appendChild(row);
                        } else {
                            const row = document.createElement('div');
                            row.className = 'season-detail-row';
                            row.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; margin-top: 0.5rem;';
                            row.innerHTML = `
                                <input type="text" class="staff-season-name" placeholder="Season ${index + 1}" value="${detail.season || ''}">
                                <input type="text" class="staff-season-platform" placeholder="Platform" value="${detail.platform || ''}">
                                <input type="text" class="staff-season-year" placeholder="Year" value="${detail.year || ''}">
                                <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 1rem;">
                                    <i class="fas fa-minus"></i>
                                </button>
                            `;
                            container.appendChild(row);
                        }
                    });
                }
            });
        }
        
        // Clear and load platforms
        document.getElementById('platformsContainer').innerHTML = '';
        platformCounter = 0;
        const platforms = post.platformSection?.platforms || post.platforms || [];
        if (platforms.length > 0) {
            platforms.forEach(platform => {
                addPlatformItem();
                const items = document.querySelectorAll('#platformsContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.platform-name').value = platform.name || '';
                lastItem.querySelector('.platform-link').value = platform.link || '';
            });
        }
        
        // Clear and load trailers
        document.getElementById('trailersContainer').innerHTML = '';
        trailerCounter = 0;
        if (post.trailers && post.trailers.length > 0) {
            post.trailers.forEach(trailer => {
                addTrailerItem();
                const items = document.querySelectorAll('#trailersContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.trailer-title').value = trailer.title || '';
                lastItem.querySelector('.trailer-description').value = trailer.description || '';
                lastItem.querySelector('.trailer-videoId').value = trailer.videoId || '';
            });
        }
        
        // Clear and load review videos
        document.getElementById('reviewVideosContainer').innerHTML = '';
        reviewVideoCounter = 0;
        if (post.reviewVideos && post.reviewVideos.length > 0) {
            post.reviewVideos.forEach(video => {
                addReviewVideo();
                const items = document.querySelectorAll('#reviewVideosContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.reviewVideo-title').value = video.title || '';
                lastItem.querySelector('.reviewVideo-description').value = video.description || '';
                lastItem.querySelector('.reviewVideo-videoId').value = video.videoId || '';
            });
        }
        
        // Clear and load ticker items
        document.getElementById('tickerContainer').innerHTML = '';
        tickerCounter = 0;
        if (post.tickerItems && post.tickerItems.length > 0) {
            post.tickerItems.forEach(item => {
                addTickerItem();
                const items = document.querySelectorAll('#tickerContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.ticker-text').value = item.text || '';
                lastItem.querySelector('.ticker-link').value = item.link || '';
            });
        }
        
        // Clear and load crew members
        document.getElementById('crewContainer').innerHTML = '';
        crewCounter = 0;
        if (post.crew && post.crew.length > 0) {
            post.crew.forEach(member => {
                addCrewMember();
                const items = document.querySelectorAll('#crewContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.crew-name').value = member.name || '';
                lastItem.querySelector('.crew-role').value = member.role || '';
                lastItem.querySelector('.crew-platform').value = member.platform || '';
                lastItem.querySelector('.crew-avatar').value = member.avatar || '';
                lastItem.querySelector('.crew-projectImage').value = member.projectImage || '';
                lastItem.querySelector('.crew-projectLogo').value = member.projectLogo || '';
                lastItem.querySelector('.crew-description').value = member.description || '';
                
                // Load season details
                if (member.seasonDetails && member.seasonDetails.length > 0) {
                    const container = lastItem.querySelector('.crew-season-details-container');
                    container.innerHTML = '';
                    member.seasonDetails.forEach((detail, index) => {
                        if (index === 0) {
                            const row = document.createElement('div');
                            row.className = 'season-detail-row';
                            row.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center;';
                            row.innerHTML = `
                                <input type="text" class="crew-season-name" placeholder="Season 1" value="${detail.season || ''}">
                                <input type="text" class="crew-season-platform" placeholder="Platform" value="${detail.platform || ''}">
                                <input type="text" class="crew-season-year" placeholder="Year" value="${detail.year || ''}">
                                <button type="button" class="btn-success" onclick="addCrewSeasonDetail(this)" style="padding: 0.5rem 1rem;">
                                    <i class="fas fa-plus"></i>
                                </button>
                            `;
                            container.appendChild(row);
                        } else {
                            const row = document.createElement('div');
                            row.className = 'season-detail-row';
                            row.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; margin-top: 0.5rem;';
                            row.innerHTML = `
                                <input type="text" class="crew-season-name" placeholder="Season ${index + 1}" value="${detail.season || ''}">
                                <input type="text" class="crew-season-platform" placeholder="Platform" value="${detail.platform || ''}">
                                <input type="text" class="crew-season-year" placeholder="Year" value="${detail.year || ''}">
                                <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 1rem;">
                                    <i class="fas fa-minus"></i>
                                </button>
                            `;
                            container.appendChild(row);
                        }
                    });
                }
            });
        }
        
        // Clear and load dubbing studios
        document.getElementById('dubbingContainer').innerHTML = '';
        dubbingCounter = 0;
        if (post.dubbingStudios && post.dubbingStudios.length > 0) {
            post.dubbingStudios.forEach(studio => {
                addDubbingStudio();
                const items = document.querySelectorAll('#dubbingContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.dubbing-name').value = studio.name || '';
                lastItem.querySelector('.dubbing-role').value = studio.role || '';
                lastItem.querySelector('.dubbing-platform').value = studio.platform || '';
                lastItem.querySelector('.dubbing-location').value = studio.location || '';
                lastItem.querySelector('.dubbing-avatar').value = studio.avatar || '';
                lastItem.querySelector('.dubbing-projectImage').value = studio.projectImage || '';
                lastItem.querySelector('.dubbing-projectLogo').value = studio.projectLogo || '';
                lastItem.querySelector('.dubbing-seasons').value = studio.seasons || '';
                lastItem.querySelector('.dubbing-description').value = studio.description || '';
            });
        }
        
        // Clear and load seasons
        document.getElementById('seasonsContainer').innerHTML = '';
        seasonCounter = 0;
        if (post.seasons && post.seasons.length > 0) {
            post.seasons.forEach(season => {
                addSeason();
                const items = document.querySelectorAll('#seasonsContainer .dynamic-item');
                const lastItem = items[items.length - 1];
                lastItem.querySelector('.season-seasonNumber').value = season.seasonNumber || '';
                lastItem.querySelector('.season-type').value = season.type || '';
                lastItem.querySelector('.season-studio').value = season.studio || '';
                lastItem.querySelector('.season-episodes').value = season.episodes || '';
                lastItem.querySelector('.season-duration').value = season.duration || '';
                lastItem.querySelector('.season-releaseDate').value = season.releaseDate || '';
                lastItem.querySelector('.season-status').value = season.status || '';
                lastItem.querySelector('.season-synopsis').value = season.synopsis || '';
                lastItem.querySelector('.season-spoilerAlert').value = season.spoilerAlert || '';
                
                // Load Telugu section
                if (season.telugu) {
                    lastItem.querySelector('.season-telugu-studio').value = season.telugu.studio || '';
                    lastItem.querySelector('.season-telugu-format').value = season.telugu.format || '';
                    lastItem.querySelector('.season-telugu-premiereDate').value = season.telugu.premiereDate || '';
                    lastItem.querySelector('.season-telugu-status').value = season.telugu.status || '';
                    lastItem.querySelector('.season-telugu-language').value = season.telugu.language || '';
                }
            });
        }
        
        currentEditingId = id;
        document.getElementById('postForm').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Delete Post
async function deletePost(id) {
    const post = postsData.find(p => p.postId == id);
    if (!post) return;
    
    if (!confirm(`Delete post "${post.cardInfo?.title || post.title}"?`)) return;
    
    // Delete from Firebase if it has a Firebase ID
    if (post.firebaseId) {
        const deleted = await deleteFromFirebase('posts', post.firebaseId);
        if (deleted) {
            console.log('✓ Deleted from Firebase');
        }
    }
    
    // Delete from local storage
    postsData = postsData.filter(p => p.postId != id);
    savePostsToLocalStorage();
    loadPostsTable();
    updateStats();
    alert('Post deleted successfully!' + (post.firebaseId ? ' (Also deleted from Firebase)' : ''));
}

// ============================================
// DYNAMIC ITEMS - TICKER
// ============================================

function addTickerItem() {
    tickerCounter++;
    const container = document.getElementById('tickerContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Ticker ${tickerCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group full-width">
                <label>Text</label>
                <input type="text" class="ticker-text" placeholder="New episode released!">
            </div>
            <div class="form-group full-width">
                <label>Link</label>
                <input type="url" class="ticker-link" placeholder="https://...">
            </div>
        </div>
    `;
    container.appendChild(div);
}

// ============================================
// DYNAMIC ITEMS - CAST
// ============================================

function addCastMember() {
    castCounter++;
    const container = document.getElementById('castContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    
    const uniqueId = `cast-${castCounter}-${Date.now()}`;
    
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Cast Member ${castCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group full-width" style="position: relative;">
                <label>Artist Name <span class="required">*</span></label>
                <input type="text" class="cast-actorName" placeholder="Type artist name..." oninput="showArtistSuggestions(this, '${uniqueId}')" autocomplete="off">
                <input type="hidden" class="cast-artistId">
                <div id="suggestions-${uniqueId}" class="artist-suggestions" style="display: none; position: absolute; z-index: 1000; background: var(--card-bg); border: 2px solid var(--border-color); max-height: 200px; overflow-y: auto; width: 100%; margin-top: 0.25rem;"></div>
                <small style="color: var(--accent-yellow);">Type to search artists from database</small>
            </div>
            <div class="form-group">
                <label>Artist Type (Auto-filled)</label>
                <input type="text" class="cast-actorType" placeholder="Auto-filled" readonly style="background: var(--bg-tertiary);">
            </div>
            <div class="form-group full-width">
                <label>Artist Image (Auto-filled)</label>
                <input type="url" class="cast-actorImage" placeholder="Auto-filled" readonly style="background: var(--bg-tertiary);">
            </div>
            <div class="form-group">
                <label>Character Name <span class="required">*</span></label>
                <input type="text" class="cast-characterName" placeholder="Okarun">
            </div>
            <div class="form-group full-width">
                <label>Card Image (Front Frame) <span class="required">*</span></label>
                <input type="url" class="cast-characterImage" placeholder="https://...">
                <small style="color: var(--accent-yellow);">Small image shown in cast grid (front card)</small>
            </div>
            <div class="form-group full-width">
                <label>Modal Left Image (Big)</label>
                <input type="url" class="cast-characterImageHidden" placeholder="https://...">
                <small style="color: var(--accent-yellow);">Large image shown on left side when modal opens</small>
            </div>
            <div class="form-group full-width">
                <label>Character Logo URL</label>
                <input type="url" class="cast-characterLogo" placeholder="https://...">
            </div>
            
            <!-- Voice Artist Info Sub-section -->
            <div class="form-group full-width" style="margin-top: 1rem; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px; border-left: 4px solid var(--accent-blue);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <h4 style="margin: 0; color: var(--accent-blue); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px;">Voice Artist Info (Tooltip Data)</h4>
                    <button type="button" class="btn-success" onclick="addCastPlatformEntry(this)" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">
                        <i class="fas fa-plus"></i> Add Platform
                    </button>
                </div>
                <div class="cast-platform-entries-container">
                    <div class="cast-platform-entry" style="display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.75rem; margin-bottom: 0.75rem; padding: 0.75rem; background: var(--card-bg); border-radius: 6px;">
                        <div>
                            <label style="font-size: 0.85rem; color: var(--text-secondary);">Platform</label>
                            <input type="text" class="cast-platform" placeholder="Crunchyroll" style="margin-top: 0.25rem;">
                        </div>
                        <div>
                            <label style="font-size: 0.85rem; color: var(--text-secondary);">Season</label>
                            <input type="text" class="cast-season" placeholder="Fall" style="margin-top: 0.25rem;">
                        </div>
                        <div>
                            <label style="font-size: 0.85rem; color: var(--text-secondary);">Year</label>
                            <input type="text" class="cast-year" placeholder="2024" style="margin-top: 0.25rem;">
                        </div>
                        <div style="display: flex; align-items: flex-end;">
                            <button type="button" class="btn-danger" onclick="removeCastPlatformEntry(this)" style="padding: 0.5rem 0.8rem; height: fit-content;">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <small style="display: block; margin-top: 0.5rem; color: var(--text-secondary); font-style: italic;">Add multiple platforms if artist worked on different platforms. Tooltip will show dots to navigate between them.</small>
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Add new platform entry for cast
function addCastPlatformEntry(button) {
    const container = button.closest('.form-group').querySelector('.cast-platform-entries-container');
    const newEntry = document.createElement('div');
    newEntry.className = 'cast-platform-entry';
    newEntry.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.75rem; margin-bottom: 0.75rem; padding: 0.75rem; background: var(--card-bg); border-radius: 6px;';
    newEntry.innerHTML = `
        <div>
            <label style="font-size: 0.85rem; color: var(--text-secondary);">Platform</label>
            <input type="text" class="cast-platform" placeholder="Netflix" style="margin-top: 0.25rem;">
        </div>
        <div>
            <label style="font-size: 0.85rem; color: var(--text-secondary);">Season</label>
            <input type="text" class="cast-season" placeholder="Spring" style="margin-top: 0.25rem;">
        </div>
        <div>
            <label style="font-size: 0.85rem; color: var(--text-secondary);">Year</label>
            <input type="text" class="cast-year" placeholder="2025" style="margin-top: 0.25rem;">
        </div>
        <div style="display: flex; align-items: flex-end;">
            <button type="button" class="btn-danger" onclick="removeCastPlatformEntry(this)" style="padding: 0.5rem 0.8rem; height: fit-content;">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    container.appendChild(newEntry);
}

// Remove platform entry for cast
function removeCastPlatformEntry(button) {
    const entry = button.closest('.cast-platform-entry');
    const container = entry.parentElement;
    if (container.children.length > 1) {
        entry.remove();
    } else {
        alert('At least one platform entry is required!');
    }
}

// Show artist suggestions when typing
function showArtistSuggestions(input, uniqueId) {
    const searchTerm = input.value.toLowerCase().trim();
    const suggestionsDiv = document.getElementById(`suggestions-${uniqueId}`);
    
    if (!searchTerm) {
        suggestionsDiv.style.display = 'none';
        return;
    }
    
    // Filter artists by name
    const matches = artistsData.filter(artist => 
        artist.name.toLowerCase().includes(searchTerm)
    );
    
    if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }
    
    // Show suggestions
    suggestionsDiv.innerHTML = matches.map(artist => `
        <div onclick="selectArtist('${uniqueId}', '${artist.artistId}')" style="padding: 0.75rem; cursor: pointer; border-bottom: 1px solid var(--border-color); hover: background: var(--bg-secondary);" onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background='transparent'">
            <strong>${artist.name}</strong> <span style="color: var(--text-secondary);">(${artist.type})</span>
        </div>
    `).join('');
    
    suggestionsDiv.style.display = 'block';
}

// Select artist from suggestions
function selectArtist(uniqueId, artistId) {
    const artist = artistsData.find(a => a.artistId === artistId);
    if (!artist) return;
    
    const suggestionsDiv = document.getElementById(`suggestions-${uniqueId}`);
    const container = suggestionsDiv.closest('.dynamic-item');
    
    // Fill artist info
    container.querySelector('.cast-artistId').value = artist.artistId;
    container.querySelector('.cast-actorName').value = artist.name;
    container.querySelector('.cast-actorType').value = artist.type;
    container.querySelector('.cast-actorImage').value = artist.image;
    
    // Hide suggestions
    suggestionsDiv.style.display = 'none';
}

// Fill artist info (kept for backward compatibility)
function fillArtistInfo(selectElement) {
    const artistId = selectElement.value;
    if (!artistId) return;
    
    const artist = artistsData.find(a => a.artistId === artistId);
    if (!artist) return;
    
    const container = selectElement.closest('.dynamic-item');
    container.querySelector('.cast-actorName').value = artist.name;
    container.querySelector('.cast-actorType').value = artist.type;
    container.querySelector('.cast-actorImage').value = artist.image;
}

function addCastSeasonDetail(button) {
    const container = button.closest('.cast-season-details-container');
    const row = document.createElement('div');
    row.className = 'season-detail-row';
    row.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; margin-top: 0.5rem;';
    row.innerHTML = `
        <input type="text" class="cast-season-name" placeholder="Season 2">
        <input type="text" class="cast-season-platform" placeholder="Platform">
        <input type="text" class="cast-season-year" placeholder="Year">
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 1rem;">
            <i class="fas fa-minus"></i>
        </button>
    `;
    container.appendChild(row);
}

// ============================================
// DYNAMIC ITEMS - STAFF
// ============================================

function addStaffMember() {
    staffCounter++;
    const container = document.getElementById('staffContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    
    const uniqueId = `staff-${staffCounter}-${Date.now()}`;
    
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Staff Member ${staffCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group full-width" style="position: relative;">
                <label>Staff Name <span class="required">*</span></label>
                <input type="text" class="staff-name" placeholder="Type staff name..." oninput="showStaffSuggestions(this, '${uniqueId}')" autocomplete="off">
                <input type="hidden" class="staff-artistId">
                <div id="suggestions-${uniqueId}" class="artist-suggestions" style="display: none; position: absolute; z-index: 1000; background: var(--card-bg); border: 2px solid var(--border-color); max-height: 200px; overflow-y: auto; width: 100%; margin-top: 0.25rem;"></div>
                <small style="color: var(--accent-yellow);">Type to search staff from database</small>
            </div>
            <div class="form-group">
                <label>Type (Auto-filled)</label>
                <input type="text" class="staff-type" placeholder="Auto-filled" readonly style="background: var(--bg-tertiary);">
            </div>
            <div class="form-group full-width">
                <label>Image (Auto-filled)</label>
                <input type="url" class="staff-image" placeholder="Auto-filled" readonly style="background: var(--bg-tertiary);">
            </div>
            <div class="form-group">
                <label>Role <span class="required">*</span></label>
                <input type="text" class="staff-role" placeholder="Director, Producer, etc.">
            </div>
            <div class="form-group">
                <label>Platform</label>
                <input type="text" class="staff-platform" placeholder="Crunchyroll">
            </div>
            <div class="form-group full-width">
                <label>Season Details</label>
                <div class="staff-season-details-container">
                    <div class="season-detail-row" style="display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center;">
                        <input type="text" class="staff-season-name" placeholder="Season 1">
                        <input type="text" class="staff-season-platform" placeholder="Platform">
                        <input type="text" class="staff-season-year" placeholder="Year">
                        <button type="button" class="btn-success" onclick="addStaffSeasonDetail(this)" style="padding: 0.5rem 1rem;">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="form-group full-width">
                <label>Description</label>
                <textarea class="staff-description" rows="2" placeholder="Additional info..."></textarea>
            </div>
        </div>
    `;
    container.appendChild(div);
}

// Show staff suggestions when typing
function showStaffSuggestions(input, uniqueId) {
    const searchTerm = input.value.toLowerCase().trim();
    const suggestionsDiv = document.getElementById(`suggestions-${uniqueId}`);
    
    if (!searchTerm) {
        suggestionsDiv.style.display = 'none';
        return;
    }
    
    // Filter artists by name (show all types)
    const matches = artistsData.filter(artist => 
        artist.name.toLowerCase().includes(searchTerm)
    );
    
    if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }
    
    // Show suggestions
    suggestionsDiv.innerHTML = matches.map(artist => `
        <div onclick="selectStaff('${uniqueId}', '${artist.artistId}')" style="padding: 0.75rem; cursor: pointer; border-bottom: 1px solid var(--border-color);" onmouseover="this.style.background='var(--bg-secondary)'" onmouseout="this.style.background='transparent'">
            <strong>${artist.name}</strong> <span style="color: var(--text-secondary);">(${artist.type})</span>
        </div>
    `).join('');
    
    suggestionsDiv.style.display = 'block';
}

// Select staff from suggestions
function selectStaff(uniqueId, artistId) {
    const artist = artistsData.find(a => a.artistId === artistId);
    if (!artist) return;
    
    const suggestionsDiv = document.getElementById(`suggestions-${uniqueId}`);
    const container = suggestionsDiv.closest('.dynamic-item');
    
    // Fill staff info
    container.querySelector('.staff-artistId').value = artist.artistId;
    container.querySelector('.staff-name').value = artist.name;
    container.querySelector('.staff-type').value = artist.type;
    container.querySelector('.staff-image').value = artist.image;
    
    // Hide suggestions
    suggestionsDiv.style.display = 'none';
}

// Fill staff info (kept for backward compatibility)
function fillStaffInfo(selectElement) {
    const artistId = selectElement.value;
    if (!artistId) return;
    
    const artist = artistsData.find(a => a.artistId === artistId);
    if (!artist) return;
    
    const container = selectElement.closest('.dynamic-item');
    container.querySelector('.staff-name').value = artist.name;
    container.querySelector('.staff-type').value = artist.type;
    container.querySelector('.staff-image').value = artist.image;
}

function addStaffSeasonDetail(button) {
    const container = button.closest('.staff-season-details-container');
    const row = document.createElement('div');
    row.className = 'season-detail-row';
    row.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; margin-top: 0.5rem;';
    row.innerHTML = `
        <input type="text" class="staff-season-name" placeholder="Season 2">
        <input type="text" class="staff-season-platform" placeholder="Platform">
        <input type="text" class="staff-season-year" placeholder="Year">
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 1rem;">
            <i class="fas fa-minus"></i>
        </button>
    `;
    container.appendChild(row);
}

// ============================================
// DYNAMIC ITEMS - CREW
// ============================================

function addCrewMember() {
    crewCounter++;
    const container = document.getElementById('crewContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Crew Member ${crewCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Name</label>
                <input type="text" class="crew-name" placeholder="Director Name">
            </div>
            <div class="form-group">
                <label>Role</label>
                <input type="text" class="crew-role" placeholder="Director">
            </div>
            <div class="form-group">
                <label>Platform</label>
                <input type="text" class="crew-platform" placeholder="Crunchyroll">
            </div>
            <div class="form-group full-width">
                <label>Avatar URL</label>
                <input type="url" class="crew-avatar" placeholder="https://...">
            </div>
            <div class="form-group full-width">
                <label>Project Image URL</label>
                <input type="url" class="crew-projectImage" placeholder="https://...">
            </div>
            <div class="form-group full-width">
                <label>Project Logo URL</label>
                <input type="url" class="crew-projectLogo" placeholder="https://...">
            </div>
            <div class="form-group full-width">
                <label>Season Details</label>
                <div class="crew-season-details-container">
                    <div class="season-detail-row" style="display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center;">
                        <input type="text" class="crew-season-name" placeholder="Season 1">
                        <input type="text" class="crew-season-platform" placeholder="Platform">
                        <input type="text" class="crew-season-year" placeholder="Year">
                        <button type="button" class="btn-success" onclick="addCrewSeasonDetail(this)" style="padding: 0.5rem 1rem;">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="form-group full-width">
                <label>Description</label>
                <textarea class="crew-description" rows="2" placeholder="Additional info..."></textarea>
            </div>
        </div>
    `;
    container.appendChild(div);
}

function addCrewSeasonDetail(button) {
    const container = button.closest('.crew-season-details-container');
    const row = document.createElement('div');
    row.className = 'season-detail-row';
    row.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 0.5rem; align-items: center; margin-top: 0.5rem;';
    row.innerHTML = `
        <input type="text" class="crew-season-name" placeholder="Season 2">
        <input type="text" class="crew-season-platform" placeholder="Platform">
        <input type="text" class="crew-season-year" placeholder="Year">
        <button type="button" class="btn-danger" onclick="this.parentElement.remove()" style="padding: 0.5rem 1rem;">
            <i class="fas fa-minus"></i>
        </button>
    `;
    container.appendChild(row);
}

// ============================================
// DYNAMIC ITEMS - DUBBING STUDIOS
// ============================================

function addDubbingStudio() {
    dubbingCounter++;
    const container = document.getElementById('dubbingContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Dubbing Studio ${dubbingCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();"><i class="fas fa-trash"></i> Remove</button>
        </div>
        <div class="form-grid">
            <div class="form-group"><label>Name</label><input type="text" class="dubbing-name" placeholder="Studio Name"></div>
            <div class="form-group"><label>Role</label><input type="text" class="dubbing-role" placeholder="Dubbing Studio"></div>
            <div class="form-group"><label>Platform</label><input type="text" class="dubbing-platform" placeholder="Crunchyroll"></div>
            <div class="form-group"><label>Location</label><input type="text" class="dubbing-location" placeholder="Hyderabad"></div>
            <div class="form-group full-width"><label>Avatar URL</label><input type="url" class="dubbing-avatar" placeholder="https://..."></div>
            <div class="form-group full-width"><label>Project Image URL</label><input type="url" class="dubbing-projectImage" placeholder="https://..."></div>
            <div class="form-group full-width"><label>Project Logo URL</label><input type="url" class="dubbing-projectLogo" placeholder="https://..."></div>
            <div class="form-group"><label>Seasons</label><input type="text" class="dubbing-seasons" placeholder="Season 1, 2"></div>
            <div class="form-group full-width"><label>Description</label><textarea class="dubbing-description" rows="2" placeholder="Additional info..."></textarea></div>
        </div>
    `;
    container.appendChild(div);
}

// ============================================
// DYNAMIC ITEMS - REVIEW VIDEOS
// ============================================

function addReviewVideo() {
    reviewVideoCounter++;
    const container = document.getElementById('reviewVideosContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Review Video ${reviewVideoCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();"><i class="fas fa-trash"></i> Remove</button>
        </div>
        <div class="form-grid">
            <div class="form-group full-width"><label>Title</label><input type="text" class="reviewVideo-title" placeholder="Review Title"></div>
            <div class="form-group full-width"><label>Description</label><textarea class="reviewVideo-description" rows="2" placeholder="Review description..."></textarea></div>
            <div class="form-group full-width"><label>Video ID</label><input type="text" class="reviewVideo-videoId" placeholder="YouTube Video ID"></div>
        </div>
    `;
    container.appendChild(div);
}

// ============================================
// DYNAMIC ITEMS - SEASONS
// ============================================

function addSeasonItem() {
    seasonCounter++;
    const container = document.getElementById('seasonsContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Season ${seasonCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();"><i class="fas fa-trash"></i> Remove</button>
        </div>
        <div class="form-grid">
            <div class="form-group"><label>Season Number</label><input type="text" class="season-seasonNumber" placeholder="1"></div>
            <div class="form-group"><label>Type</label><input type="text" class="season-type" placeholder="TV Series"></div>
            <div class="form-group"><label>Studio</label><input type="text" class="season-studio" placeholder="Studio Name"></div>
            <div class="form-group"><label>Episodes</label><input type="text" class="season-episodes" placeholder="12"></div>
            <div class="form-group"><label>Duration</label><input type="text" class="season-duration" placeholder="24 Min"></div>
            <div class="form-group"><label>Release Date</label><input type="text" class="season-releaseDate" placeholder="Oct 2024"></div>
            <div class="form-group"><label>Status</label><input type="text" class="season-status" placeholder="Airing"></div>
            <div class="form-group"><label>Spoiler Alert</label><select class="season-spoilerAlert"><option value="visible">Visible</option><option value="hidden">Hidden</option></select></div>
            <div class="form-group full-width"><label>Synopsis</label><textarea class="season-synopsis" rows="3" placeholder="Season synopsis..."></textarea></div>
            <div class="form-group full-width">
                <button type="button" class="btn-secondary" onclick="toggleTeluguDetails(this)"><i class="fas fa-chevron-down"></i> Show Telugu Details</button>
                <div class="form-grid" style="display: none; margin-top: 1rem; padding-top: 1rem; border-top: 2px solid var(--border-color);">
                    <div class="form-group"><label>Telugu Studio</label><input type="text" class="season-telugu-studio" placeholder="Studio Name"></div>
                    <div class="form-group"><label>Telugu Format</label><input type="text" class="season-telugu-format" placeholder="Dub"></div>
                    <div class="form-group"><label>Telugu Premiere Date</label><input type="text" class="season-telugu-premiereDate" placeholder="Oct 2024"></div>
                    <div class="form-group"><label>Telugu Status</label><input type="text" class="season-telugu-status" placeholder="Airing"></div>
                    <div class="form-group"><label>Telugu Language</label><input type="text" class="season-telugu-language" placeholder="Telugu"></div>
                </div>
            </div>
        </div>
    `;
    container.appendChild(div);
}

function toggleTeluguDetails(button) {
    const grid = button.nextElementSibling;
    if (grid.style.display === 'none') {
        grid.style.display = 'grid';
        button.innerHTML = '<i class="fas fa-chevron-up"></i> Hide Telugu Details';
    } else {
        grid.style.display = 'none';
        button.innerHTML = '<i class="fas fa-chevron-down"></i> Show Telugu Details';
    }
}

// ============================================
// DYNAMIC ITEMS - PLATFORMS
// ============================================

function addPlatformItem() {
    platformCounter++;
    const container = document.getElementById('platformsContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Platform ${platformCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();"><i class="fas fa-trash"></i> Remove</button>
        </div>
        <div class="form-grid">
            <div class="form-group"><label>Platform Name</label><input type="text" class="platform-name" placeholder="Crunchyroll"></div>
            <div class="form-group"><label>Watch URL</label><input type="url" class="platform-link" placeholder="https://www.crunchyroll.com/..."></div>
        </div>
    `;
    container.appendChild(div);
}

// ============================================
// DYNAMIC ITEMS - TRAILERS
// ============================================

function addTrailerItem() {
    trailerCounter++;
    const container = document.getElementById('trailersContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Trailer ${trailerCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();"><i class="fas fa-trash"></i> Remove</button>
        </div>
        <div class="form-grid">
            <div class="form-group full-width"><label>Title</label><input type="text" class="trailer-title" placeholder="Official Trailer"></div>
            <div class="form-group full-width"><label>Description</label><textarea class="trailer-description" rows="2" placeholder="Trailer description..."></textarea></div>
            <div class="form-group full-width"><label>Video ID</label><input type="text" class="trailer-videoId" placeholder="YouTube Video ID"></div>
        </div>
    `;
    container.appendChild(div);
}

// ============================================
// RATINGS CALCULATOR
// ============================================

function addMalSeason() {
    malSeasonCount++;
    const container = document.getElementById('malRatingsContainer');
    const div = document.createElement('div');
    div.className = 'form-group';
    div.innerHTML = `
        <label>Season ${malSeasonCount} Rating</label>
        <input type="number" class="mal-rating-input" step="0.01" min="0" max="10" placeholder="8.5" oninput="autoCalculateRating()">
    `;
    container.appendChild(div);
}

function autoCalculateRating() {
    const malInputs = document.querySelectorAll('.mal-rating-input');
    const crunchyrollInput = document.getElementById('crunchyrollRating');
    
    let malTotal = 0;
    let malCount = 0;
    
    malInputs.forEach(input => {
        const value = parseFloat(input.value);
        if (!isNaN(value) && value > 0) {
            malTotal += value;
            malCount++;
        }
    });
    
    const crunchyrollValue = parseFloat(crunchyrollInput.value);
    let crunchyrollConverted = 0;
    if (!isNaN(crunchyrollValue) && crunchyrollValue > 0) {
        crunchyrollConverted = (crunchyrollValue / 5) * 10;
    }
    
    if (malCount === 0 && crunchyrollConverted === 0) {
        document.getElementById('ratingResult').style.display = 'none';
        document.getElementById('postRating').value = '';
        return;
    }
    
    let finalRating = 0;
    if (malCount > 0 && crunchyrollConverted > 0) {
        const malAverage = malTotal / malCount;
        finalRating = (malAverage + crunchyrollConverted) / 2;
    } else if (malCount > 0) {
        finalRating = malTotal / malCount;
    } else {
        finalRating = crunchyrollConverted;
    }
    
    finalRating = Math.round(finalRating * 10) / 10;
    
    document.getElementById('calculatedRating').textContent = finalRating.toFixed(1);
    document.getElementById('postRating').value = finalRating.toFixed(1);
    document.getElementById('ratingResult').style.display = 'block';
}

// ============================================
// CRUNCHYROLL HTML EXTRACTOR
// ============================================

function extractCrunchyrollImages() {
    const html = document.getElementById('crunchyrollHtml').value;
    
    if (!html) {
        alert('Please paste HTML code first!');
        return;
    }
    
    const backdropMatch = html.match(/backdrop_wide[^"]*\.jpg/);
    const backgroundMatch = html.match(/backdrop_tall[^"]*\.jpg/);
    
    if (backdropMatch) {
        const backdropUrl = 'https://www.crunchyroll.com/imgsrv/display/thumbnail/1920x1080/catalog/crunchyroll/' + backdropMatch[0];
        document.getElementById('postBackdrop').value = backdropUrl;
    }
    
    if (backgroundMatch) {
        const backgroundUrl = 'https://www.crunchyroll.com/imgsrv/display/thumbnail/1920x1080/catalog/crunchyroll/' + backgroundMatch[0];
        document.getElementById('postBgr').value = backgroundUrl;
    }
    
    if (backdropMatch || backgroundMatch) {
        alert('✅ Images extracted successfully!');
    } else {
        alert('⚠️ No images found in the HTML code.');
    }
}

// ============================================
// AI SYNOPSIS PROMPT GENERATOR
// ============================================

function generateSynopsisPrompt() {
    const title = document.getElementById('postTitle').value;
    const genres = document.getElementById('postGenres').value;
    
    if (!title) {
        alert('Please enter the anime title first!');
        return;
    }
    
    const prompt = `Write a compelling and engaging synopsis for the anime "${title}"${genres ? ` (Genres: ${genres})` : ''}. The synopsis should be:
- 3-4 sentences long
- Capture the essence of the story
- Be exciting and make viewers want to watch
- Avoid spoilers
- Written in a professional tone

Please provide only the synopsis text, no additional commentary.`;
    
    document.getElementById('synopsisPromptDisplay').textContent = prompt;
    document.getElementById('synopsisPromptDisplay').style.display = 'block';
    document.getElementById('copySynopsisBtn').style.display = 'inline-flex';
    document.getElementById('openChatGPTBtn').style.display = 'inline-flex';
}

function copySynopsisPrompt() {
    const prompt = document.getElementById('synopsisPromptDisplay').textContent;
    navigator.clipboard.writeText(prompt).then(() => {
        const btn = document.getElementById('copySynopsisBtn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        btn.style.background = 'var(--accent-yellow)';
        btn.style.color = '#000';
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = '';
            btn.style.color = '';
        }, 2000);
    });
}

function openChatGPT() {
    window.open('https://chat.openai.com/', '_blank');
}

// ============================================
// LIVE PREVIEW & CODE VIEW
// ============================================

function toggleLivePreview() {
    const previewColumn = document.getElementById('previewColumn');
    const container = document.getElementById('formPreviewContainer');
    const btn = document.getElementById('previewToggleBtn');
    
    if (previewColumn.style.display === 'none') {
        previewColumn.style.display = 'block';
        container.style.gridTemplateColumns = '1fr 400px';
        btn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Preview';
        updateLivePreview();
    } else {
        previewColumn.style.display = 'none';
        container.style.gridTemplateColumns = '1fr';
        btn.innerHTML = '<i class="fas fa-eye"></i> Show Live Preview';
    }
}

function updateLivePreview() {
    document.getElementById('previewTitle').textContent = document.getElementById('postTitle').value || 'Title Preview';
    document.getElementById('previewYear').textContent = document.getElementById('postYear').value || '2025';
    document.getElementById('previewRating').textContent = '⭐ ' + (document.getElementById('postRating').value || '0.0');
    document.getElementById('previewAgeRating').textContent = document.getElementById('postAgeRating').value || 'PG-13';
    document.getElementById('previewGenres').textContent = document.getElementById('postGenres').value || 'Genres';
    document.getElementById('previewSynopsis').textContent = document.getElementById('postSynopsis').value || 'Synopsis will appear here...';
    
    const posterUrl = document.getElementById('postPoster').value;
    if (posterUrl) {
        document.getElementById('previewPoster').src = posterUrl;
    }
}

function toggleCodeView() {
    const codeColumn = document.getElementById('codeColumn');
    const container = document.getElementById('formPreviewContainer');
    const btn = document.getElementById('codeToggleBtn');
    
    if (codeColumn.style.display === 'none') {
        codeColumn.style.display = 'block';
        container.style.gridTemplateColumns = '1fr 400px';
        btn.innerHTML = '<i class="fas fa-code"></i> Hide Code';
        updateCodeView();
    } else {
        codeColumn.style.display = 'none';
        container.style.gridTemplateColumns = '1fr';
        btn.innerHTML = '<i class="fas fa-code"></i> Show Code';
    }
}

function updateCodeView() {
    const postData = collectPostData();
    const jsonCode = JSON.stringify(postData, null, 2);
    document.getElementById('codeContent').textContent = jsonCode;
}

function copyCode() {
    const code = document.getElementById('codeContent').textContent;
    navigator.clipboard.writeText(code).then(() => {
        alert('✅ Code copied to clipboard!');
    });
}

// ============================================
// EXPORT/IMPORT FUNCTIONS
// ============================================

function exportAllPosts() {
    const dataStr = JSON.stringify(postsData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tadb-posts-export.json';
    link.click();
    URL.revokeObjectURL(url);
}

function importPosts() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const imported = JSON.parse(event.target.result);
                if (confirm(`Import ${imported.length} posts? This will replace existing data.`)) {
                    postsData = imported;
                    savePostsToLocalStorage();
                    loadPostsTable();
                    updateStats();
                    alert('✅ Posts imported successfully!');
                }
            } catch (error) {
                alert('❌ Error importing file: ' + error.message);
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

console.log('✅ Admin Dashboard Loaded - Manual Mode (No Firebase)');

// ============================================
// APPLY CODE MODAL (PLACEHOLDER)
// ============================================

function openApplyCodeModal() {
    const code = prompt('Paste your JSON code here:');
    if (code) {
        try {
            const postData = JSON.parse(code);
            
            // Fill the form with the data
            if (postData.id) document.getElementById('postId').value = postData.id;
            if (postData.title) document.getElementById('postTitle').value = postData.title;
            if (postData.year) document.getElementById('postYear').value = postData.year;
            if (postData.rating) document.getElementById('postRating').value = postData.rating;
            if (postData.ageRating) document.getElementById('postAgeRating').value = postData.ageRating;
            if (postData.duration) document.getElementById('postDuration').value = postData.duration;
            if (postData.genres) document.getElementById('postGenres').value = postData.genres;
            if (postData.synopsis) document.getElementById('postSynopsis').value = postData.synopsis;
            if (postData.format) document.getElementById('postFormat').value = postData.format;
            if (postData.language) document.getElementById('postLanguage').value = postData.language;
            if (postData.poster) document.getElementById('postPoster').value = postData.poster;
            if (postData.backdrop) document.getElementById('postBackdrop').value = postData.backdrop;
            if (postData.bgr) document.getElementById('postBgr').value = postData.bgr;
            if (postData.logo) document.getElementById('postLogo').value = postData.logo;
            if (postData.mrp) document.getElementById('postMrp').value = postData.mrp;
            if (postData.crunchyroll) document.getElementById('postCrunchyroll').value = postData.crunchyroll;
            
            alert('✅ Code applied successfully! Review the form and save.');
        } catch (error) {
            alert('❌ Invalid JSON code: ' + error.message);
        }
    }
}

// ============================================
// AUTO-FILL SIDEBAR LOGO
// ============================================

function autoFillSidebarLogo() {
    const logoUrl = document.getElementById('logoUrl').value;
    const sidebarLogo = document.getElementById('sidebarLogo');
    const introLogo = document.getElementById('introLogo');
    
    if (sidebarLogo) {
        sidebarLogo.value = logoUrl;
    }
    if (introLogo) {
        introLogo.value = logoUrl;
    }
}

// ============================================
// AUTO-FILL INTRO TITLE
// ============================================

function autoFillIntroTitle() {
    const cardTitle = document.getElementById('cardTitle').value;
    const introMainTitle = document.getElementById('introMainTitle');
    
    if (introMainTitle) {
        introMainTitle.value = cardTitle;
    }
}

// ============================================
// DYNAMIC ITEMS - INTRO SEASONS
// ============================================

let introSeasonCounter = 0;

function addIntroSeason() {
    introSeasonCounter++;
    const container = document.getElementById('introSeasonsContainer');
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.style.cssText = 'background: var(--bg-secondary); border: 2px solid var(--border-color); padding: 1rem; margin-bottom: 1rem;';
    div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h4 style="color: var(--primary-blue);">Season ${introSeasonCounter}</h4>
            <button type="button" class="btn-danger" onclick="this.parentElement.parentElement.remove();"><i class="fas fa-trash"></i> Remove</button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>Title</label>
                <input type="text" class="intro-season-title" list="titleSuggestions" placeholder="Season 1" onchange="saveToHistory('title', this.value)">
                <datalist id="titleSuggestions">
                    <option value="Season 1">
                    <option value="Season 2">
                    <option value="Season 3">
                    <option value="Season 4">
                    <option value="Season 5">
                    <option value="Season 6">
                    <option value="Season 7">
                    <option value="Season 8">
                    <option value="Season 9">
                    <option value="Season 10">
                    <option value="Movie">
                    <option value="OVA">
                    <option value="ONA">
                    <option value="Special">
                    <option value="Trailer">
                </datalist>
            </div>
            <div class="form-group">
                <label>Year</label>
                <input type="text" class="intro-season-year" list="yearSuggestions" placeholder="2022" onchange="saveToHistory('year', this.value)">
                <datalist id="yearSuggestions">
                    <option value="2025">
                    <option value="2024">
                    <option value="2023">
                    <option value="2022">
                    <option value="2021">
                    <option value="2020">
                </datalist>
            </div>
            <div class="form-group">
                <label>Episodes</label>
                <input type="text" class="intro-season-episodes" list="episodesSuggestions" placeholder="12 Episodes" onchange="saveToHistory('episodes', this.value)">
                <datalist id="episodesSuggestions">
                    <option value="12 Episodes">
                    <option value="24 Episodes">
                    <option value="13 Episodes">
                    <option value="26 Episodes">
                    <option value="1 Episode">
                </datalist>
            </div>
            <div class="form-group">
                <label>Format</label>
                <input type="text" class="intro-season-format" list="formatSuggestions" placeholder="TV Series" onchange="saveToHistory('format', this.value)">
                <datalist id="formatSuggestions">
                    <option value="TV Series">
                    <option value="Movie">
                    <option value="OVA">
                    <option value="ONA">
                    <option value="Special">
                </datalist>
            </div>
            <div class="form-group">
                <label>Duration</label>
                <input type="text" class="intro-season-duration" list="durationSuggestions" placeholder="24 Min" onchange="saveToHistory('duration', this.value)">
                <datalist id="durationSuggestions">
                    <option value="24 Min">
                    <option value="23 Min">
                    <option value="25 Min">
                    <option value="120 Min">
                    <option value="90 Min">
                </datalist>
            </div>
            <div class="form-group">
                <label>Status</label>
                <input type="text" class="intro-season-status" list="statusSuggestions" placeholder="Completed" onchange="saveToHistory('status', this.value)">
                <datalist id="statusSuggestions">
                    <option value="Completed">
                    <option value="Ongoing">
                    <option value="Airing">
                    <option value="Upcoming">
                    <option value="Cancelled">
                </datalist>
            </div>
            <div class="form-group">
                <label>Genres (comma separated)</label>
                <input type="text" class="intro-season-genres" list="genresSuggestions" placeholder="Comedy, Action" onchange="saveToHistory('genres', this.value)">
                <datalist id="genresSuggestions">
                    <option value="Action">
                    <option value="Comedy">
                    <option value="Drama">
                    <option value="Fantasy">
                    <option value="Romance">
                    <option value="Sci-Fi">
                    <option value="Thriller">
                    <option value="Adventure">
                </datalist>
            </div>
            <div class="form-group">
                <label>Rating</label>
                <input type="text" class="intro-season-rating" list="ratingSuggestions" placeholder="TV-14" onchange="saveToHistory('rating', this.value)">
                <datalist id="ratingSuggestions">
                    <option value="TV-14">
                    <option value="TV-PG">
                    <option value="TV-MA">
                    <option value="PG-13">
                    <option value="R">
                </datalist>
            </div>
            <div class="form-group">
                <label>Studio</label>
                <input type="text" class="intro-season-studio" list="studioSuggestions" placeholder="Wit Studio" onchange="saveToHistory('studio', this.value)">
                <datalist id="studioSuggestions">
                    <option value="Wit Studio">
                    <option value="CloverWorks">
                    <option value="MAPPA">
                    <option value="Ufotable">
                    <option value="Bones">
                </datalist>
            </div>
            <div class="form-group">
                <label>Language</label>
                <input type="text" class="intro-season-language" list="languageSuggestions" placeholder="Telugu" onchange="saveToHistory('language', this.value)">
                <datalist id="languageSuggestions">
                    <option value="Telugu">
                    <option value="Hindi">
                    <option value="Tamil">
                    <option value="English">
                </datalist>
            </div>
            <div class="form-group">
                <label>IMDB Rating</label>
                <input type="text" class="intro-season-imdbRating" list="imdbSuggestions" placeholder="8.2" onchange="saveToHistory('imdbRating', this.value)">
                <datalist id="imdbSuggestions">
                    <option value="8.0">
                    <option value="8.5">
                    <option value="9.0">
                    <option value="7.5">
                </datalist>
            </div>
        </div>
    `;
    container.appendChild(div);
    
    // Load saved history into datalists
    loadHistoryIntoDatalist('title', 'titleSuggestions');
    loadHistoryIntoDatalist('year', 'yearSuggestions');
    loadHistoryIntoDatalist('episodes', 'episodesSuggestions');
    loadHistoryIntoDatalist('format', 'formatSuggestions');
    loadHistoryIntoDatalist('duration', 'durationSuggestions');
    loadHistoryIntoDatalist('status', 'statusSuggestions');
    loadHistoryIntoDatalist('genres', 'genresSuggestions');
    loadHistoryIntoDatalist('rating', 'ratingSuggestions');
    loadHistoryIntoDatalist('studio', 'studioSuggestions');
    loadHistoryIntoDatalist('language', 'languageSuggestions');
    loadHistoryIntoDatalist('imdbRating', 'imdbSuggestions');
}

// Save user input to localStorage history
function saveToHistory(fieldName, value) {
    if (!value || value.trim() === '') return;
    
    const historyKey = `inputHistory_${fieldName}`;
    let history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    
    // Add new value if it doesn't exist
    if (!history.includes(value.trim())) {
        history.unshift(value.trim()); // Add to beginning
        // Keep only last 20 entries
        if (history.length > 20) {
            history = history.slice(0, 20);
        }
        localStorage.setItem(historyKey, JSON.stringify(history));
    }
}

// Load saved history into datalist
function loadHistoryIntoDatalist(fieldName, datalistId) {
    const historyKey = `inputHistory_${fieldName}`;
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    const datalist = document.getElementById(datalistId);
    
    if (!datalist) return;
    
    // Add history items to datalist (they will appear along with predefined options)
    history.forEach(value => {
        // Check if option already exists
        const exists = Array.from(datalist.options).some(opt => opt.value === value);
        if (!exists) {
            const option = document.createElement('option');
            option.value = value;
            datalist.appendChild(option);
        }
    });
}

// Load all saved history into datalists on page load
function loadAllHistoryIntoDatalists() {
    const datalistMappings = [
        { field: 'title', id: 'titleSuggestions' },
        { field: 'year', id: 'yearSuggestions' },
        { field: 'episodes', id: 'episodesSuggestions' },
        { field: 'format', id: 'formatSuggestions' },
        { field: 'duration', id: 'durationSuggestions' },
        { field: 'status', id: 'statusSuggestions' },
        { field: 'genres', id: 'genresSuggestions' },
        { field: 'rating', id: 'ratingSuggestions' },
        { field: 'studio', id: 'studioSuggestions' },
        { field: 'language', id: 'languageSuggestions' },
        { field: 'imdbRating', id: 'imdbSuggestions' }
    ];
    
    datalistMappings.forEach(mapping => {
        loadHistoryIntoDatalist(mapping.field, mapping.id);
    });
}


// ============================================
// ARTISTS MANAGEMENT
// ============================================

// Load Artists from LocalStorage and JSON file
async function loadArtistsFromLocalStorage() {
    // First try to load from artists-data.json file
    try {
        const response = await fetch('artists-data.json');
        if (response.ok) {
            const jsonData = await response.json();
            if (jsonData && jsonData.length > 0) {
                artistsData = jsonData;
                // Also save to localStorage for backup
                localStorage.setItem('artistsData', JSON.stringify(artistsData));
                console.log('Artists loaded from JSON file:', artistsData.length);
                return;
            }
        }
    } catch (error) {
        console.log('Could not load from JSON file, trying localStorage...');
    }
    
    // Fallback to localStorage
    const stored = localStorage.getItem('artistsData');
    if (stored) {
        artistsData = JSON.parse(stored);
        console.log('Artists loaded from localStorage:', artistsData.length);
    }
}

// Save Artists to LocalStorage
function saveArtistsToLocalStorage() {
    localStorage.setItem('artistsData', JSON.stringify(artistsData));
    // Also trigger download of JSON file
    downloadArtistsJSON();
}

// Download Artists data as JSON file
function downloadArtistsJSON() {
    const dataStr = JSON.stringify(artistsData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'artists-data.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Show Artist Form
function showArtistForm() {
    document.getElementById('artistForm').style.display = 'block';
    clearArtistForm();
    autoGenerateArtistId();
}

// Hide Artist Form
function hideArtistForm() {
    document.getElementById('artistForm').style.display = 'none';
    clearArtistForm();
}

// Clear Artist Form
function clearArtistForm() {
    document.getElementById('artistId').value = '';
    document.getElementById('artistName').value = '';
    document.getElementById('artistType').value = '';
    document.getElementById('artistInstaId').value = '';
    document.getElementById('artistImage').value = '';
    document.getElementById('artistDescription').value = '';
    currentEditingArtistId = null;
}

// Auto-generate Artist ID
function autoGenerateArtistId() {
    if (currentEditingArtistId) return;
    
    let maxId = 0;
    artistsData.forEach(artist => {
        const match = artist.artistId.match(/artist-(\d+)/);
        if (match) {
            const num = parseInt(match[1]);
            if (num > maxId) maxId = num;
        }
    });
    
    document.getElementById('artistId').value = `artist-${maxId + 1}`;
}

// Save Artist
async function saveArtist() {
    const artistId = document.getElementById('artistId').value.trim();
    const artistName = document.getElementById('artistName').value.trim();
    const artistType = document.getElementById('artistType').value;
    const artistInstaId = document.getElementById('artistInstaId').value.trim();
    const artistImage = document.getElementById('artistImage').value.trim();
    const artistDescription = document.getElementById('artistDescription').value.trim();
    
    // Validation
    if (!artistId || !artistName || !artistType || !artistImage) {
        alert('Please fill in all required fields (ID, Name, Type, Image)');
        return;
    }
    
    const artistData = {
        artistId,
        name: artistName,
        type: artistType,
        instaId: artistInstaId,
        image: artistImage,
        description: artistDescription
    };
    
    if (currentEditingArtistId) {
        // Update existing artist
        const index = artistsData.findIndex(a => a.artistId === currentEditingArtistId);
        if (index !== -1) {
            const firebaseId = artistsData[index].firebaseId;
            artistsData[index] = { ...artistData, firebaseId };
            
            // Update in Firebase
            if (firebaseId) {
                await updateInFirebase('artists', firebaseId, artistData);
            }
            
            alert('Artist updated successfully!');
        }
    } else {
        // Check for duplicate ID
        if (artistsData.some(a => a.artistId === artistId)) {
            alert('Artist ID already exists! Please use a different ID.');
            return;
        }
        
        // Save to Firebase first
        const firebaseId = await saveToFirebase('artists', artistData);
        
        // Add new artist with Firebase ID
        artistsData.push({ ...artistData, firebaseId });
        alert('Artist saved successfully!' + (firebaseId ? ' (Synced to Firebase)' : ''));
    }
    
    saveArtistsToLocalStorage();
    loadArtistsTable();
    hideArtistForm();
}

// Copy Artist JSON to Clipboard
function copyArtistJSON() {
    const artistId = document.getElementById('artistId').value.trim();
    const artistName = document.getElementById('artistName').value.trim();
    const artistType = document.getElementById('artistType').value;
    const artistInstaId = document.getElementById('artistInstaId').value.trim();
    const artistImage = document.getElementById('artistImage').value.trim();
    const artistDescription = document.getElementById('artistDescription').value.trim();
    
    // Validation
    if (!artistId || !artistName || !artistType || !artistImage) {
        alert('Please fill in all required fields (ID, Name, Type, Image) first!');
        return;
    }
    
    const artistData = {
        artistId,
        name: artistName,
        type: artistType,
        instaId: artistInstaId,
        image: artistImage,
        description: artistDescription
    };
    
    const jsonString = JSON.stringify(artistData, null, 2);
    
    // Copy to clipboard
    navigator.clipboard.writeText(jsonString).then(() => {
        alert('✅ Artist JSON copied to clipboard!\n\nYou can now paste it into artists-data.json file.');
    }).catch(err => {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = jsonString;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('✅ Artist JSON copied to clipboard!\n\nYou can now paste it into artists-data.json file.');
    });
}

// Load Artists Table
function loadArtistsTable() {
    const tbody = document.getElementById('artistsTableBody');
    
    if (artistsData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No artists yet. Create your first artist!</td></tr>';
        return;
    }
    
    tbody.innerHTML = artistsData.map(artist => `
        <tr>
            <td><strong>${artist.artistId}</strong></td>
            <td><strong>${artist.name}</strong></td>
            <td>${artist.type}</td>
            <td>${artist.instaId || '-'}</td>
            <td>
                <button class="btn-primary" onclick="editArtist('${artist.artistId}')" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteArtist('${artist.artistId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Edit Artist
function editArtist(id) {
    const artist = artistsData.find(a => a.artistId === id);
    if (!artist) {
        alert('Artist not found!');
        return;
    }
    
    showArtistForm();
    
    setTimeout(() => {
        document.getElementById('artistId').value = artist.artistId;
        document.getElementById('artistName').value = artist.name;
        document.getElementById('artistType').value = artist.type;
        document.getElementById('artistInstaId').value = artist.instaId || '';
        document.getElementById('artistImage').value = artist.image;
        document.getElementById('artistDescription').value = artist.description || '';
        
        currentEditingArtistId = id;
        document.getElementById('artistForm').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Delete Artist
function deleteArtist(id) {
    const artist = artistsData.find(a => a.artistId === id);
    if (!artist) return;
    
    if (!confirm(`Delete artist "${artist.name}"?`)) return;
    
    artistsData = artistsData.filter(a => a.artistId !== id);
    saveArtistsToLocalStorage();
    loadArtistsTable();
    alert('Artist deleted successfully!');
}

// Search Artists
function searchArtists() {
    const searchTerm = document.getElementById('artistSearchInput').value.toLowerCase();
    const resultsDiv = document.getElementById('artistSearchResults');
    
    if (!searchTerm) {
        resultsDiv.textContent = '';
        loadArtistsTable();
        return;
    }
    
    const filtered = artistsData.filter(artist => 
        artist.artistId.toLowerCase().includes(searchTerm) ||
        artist.name.toLowerCase().includes(searchTerm) ||
        artist.type.toLowerCase().includes(searchTerm)
    );
    
    resultsDiv.textContent = `Found ${filtered.length} artist(s)`;
    
    const tbody = document.getElementById('artistsTableBody');
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No artists found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filtered.map(artist => `
        <tr>
            <td><strong>${artist.artistId}</strong></td>
            <td><strong>${artist.name}</strong></td>
            <td>${artist.type}</td>
            <td>${artist.instaId || '-'}</td>
            <td>
                <button class="btn-primary" onclick="editArtist('${artist.artistId}')" style="margin-right: 0.5rem;">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-danger" onclick="deleteArtist('${artist.artistId}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

// Clear Artist Search
function clearArtistSearch() {
    document.getElementById('artistSearchInput').value = '';
    document.getElementById('artistSearchResults').textContent = '';
    loadArtistsTable();
}

// Get Artist by ID (helper function for Cast section)
function getArtistById(artistId) {
    return artistsData.find(a => a.artistId === artistId);
}
