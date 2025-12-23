// ============================================
// POST DATA LOADER - COMPLETE REWRITE
// Loads data from post-data.json and fills the post page
// ============================================

class PostDataLoader {
    constructor() {
        this.data = null;
    }

    async init() {
        try {
            console.log('🔄 Loading post data from post-data.json...');
            console.log('🔄 Current page URL:', window.location.href);
            await this.loadJSON();
            
            if (this.data) {
                console.log('✅ Data loaded, starting render...');
                this.renderAllSections();
                console.log('✅ Post data loaded and rendered successfully!');
            } else {
                console.error('❌ No data found, using hardcoded values');
                alert('Failed to load post data! Check console for errors.');
            }
        } catch (error) {
            console.error('❌ Error loading post data:', error);
            console.log('⚠️ Using fallback hardcoded data');
            alert('Error: ' + error.message);
        }
    }

    async loadJSON() {
        try {
            // Get post ID from URL
            const urlParams = new URLSearchParams(window.location.search);
            const postId = urlParams.get('id');
            
            console.log('🔍 Looking for post ID:', postId);
            
            // Try loading from Firebase first
            if (window.firebasePostLoader && postId) {
                console.log('🔄 Attempting to load from Firebase...');
                const firebaseData = await window.firebasePostLoader.getPostById(postId);
                
                if (firebaseData) {
                    console.log('✅ Loaded from Firebase:', firebaseData);
                    this.data = firebaseData;
                    return;
                }
            }
            
            // Check if data is embedded in the page first (for local file access)
            if (window.EMBEDDED_POST_DATA) {
                console.log('📦 Using embedded post data');
                this.data = window.EMBEDDED_POST_DATA;
                console.log('📦 Data loaded successfully:', this.data);
                return;
            }
            
            // Otherwise try to fetch from JSON file
            console.log('🔍 Attempting to fetch: post-data.json');
            const response = await fetch('post-data.json');
            console.log('📡 Response status:', response.status, response.statusText);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.data = await response.json();
            console.log('📦 Data loaded successfully:', this.data);
        } catch (error) {
            console.error('❌ Failed to load JSON:', error);
            console.error('❌ Error details:', error.message);
            this.data = null;
        }
    }

    renderAllSections() {
        this.renderPageTitle();
        this.renderSidebar();
        this.renderStorySection();
        this.renderStorylineSection();
        this.renderIntroductionSection();
        this.renderStaffSection();
        this.renderCastSection();
        this.renderWhereToWatchSection();
        this.renderPlatformSection();
        this.renderTrailersSection();
    }

    renderPageTitle() {
        if (this.data.pageTitle) {
            document.title = this.data.pageTitle;
            console.log('✓ Page title updated:', this.data.pageTitle);
        }
    }

    renderSidebar() {
        if (!this.data.sidebar) return;

        // Update sidebar logo
        const sidebarLogo = document.querySelector('.sidebar-logo img');
        if (sidebarLogo && this.data.sidebar.logo) {
            sidebarLogo.src = this.data.sidebar.logo;
            sidebarLogo.alt = this.data.cardInfo?.title || 'Logo';
            console.log('✓ Sidebar logo updated');
        }
    }

    renderStorySection() {
        if (!this.data.storySection) {
            console.warn('⚠️ No storySection data found');
            return;
        }

        // Story section updates the Storyline section on the page
        const storylineSection = document.querySelector('.storyline-section');
        if (!storylineSection) {
            console.error('❌ Storyline section element not found');
            return;
        }

        // Update storyline text - handle both formats: paragraphs array OR text string
        const storylineText = storylineSection.querySelector('.storyline-text');
        if (storylineText) {
            if (this.data.storySection.paragraphs && Array.isArray(this.data.storySection.paragraphs)) {
                // Old format: array of paragraphs
                storylineText.innerHTML = this.data.storySection.paragraphs
                    .map(p => `<p>${p}</p>`)
                    .join('');
                console.log('✓ Storyline text updated with', this.data.storySection.paragraphs.length, 'paragraphs');
            } else if (this.data.storySection.text) {
                // New format: single text string
                storylineText.textContent = this.data.storySection.text;
                console.log('✓ Storyline text updated from storySection.text');
            } else {
                console.warn('⚠️ No story text or paragraphs found');
            }
        } else {
            console.error('❌ Storyline text element not found');
        }
    }

    renderStorylineSection() {
        if (!this.data.storylineSection) {
            console.warn('⚠️ No storylineSection data found');
            return;
        }

        const storylineSection = document.querySelector('.storyline-section');
        if (!storylineSection) {
            console.error('❌ Storyline section element not found');
            return;
        }

        // Update storyline title
        const storylineTitle = storylineSection.querySelector('.storyline-title');
        if (storylineTitle && this.data.storylineSection.title) {
            storylineTitle.textContent = this.data.storylineSection.title;
            console.log('✓ Storyline title updated:', this.data.storylineSection.title);
        }

        // Update storyline text
        const storylineText = storylineSection.querySelector('.storyline-text');
        if (storylineText && this.data.storylineSection.text) {
            storylineText.textContent = this.data.storylineSection.text;
            console.log('✓ Storyline text updated');
        }
    }

    renderIntroductionSection() {
        if (!this.data.introductionSection) return;

        const introSection = document.querySelector('.introduction-section');
        if (!introSection) return;

        // Update logo
        const logoImg = introSection.querySelector('.intro-logo img');
        if (logoImg && this.data.introductionSection.logo) {
            logoImg.src = this.data.introductionSection.logo;
            console.log('✓ Intro logo updated');
        }

        // Update main title
        const mainTitle = introSection.querySelector('.main-title');
        if (mainTitle && this.data.introductionSection.mainTitle) {
            mainTitle.textContent = this.data.introductionSection.mainTitle;
            console.log('✓ Main title updated');
        }

        // Update season tabs and content
        if (this.data.introductionSection.seasons && this.data.introductionSection.seasons.length > 0) {
            this.renderSeasonTabs();
            this.renderSeasonContent();
        }
    }

    renderSeasonTabs() {
        const tabsContainer = document.querySelector('.season-tabs');
        if (!tabsContainer) return;

        tabsContainer.innerHTML = this.data.introductionSection.seasons.map((season, index) => `
            <button class="season-tab ${index === 0 ? 'active' : ''}" data-season="season${index + 1}">
                ${season.title}
            </button>
        `).join('');

        // Add click handlers
        const tabs = tabsContainer.querySelectorAll('.season-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const seasonId = tab.dataset.season;
                document.querySelectorAll('.season-content').forEach(content => {
                    content.classList.remove('active');
                });
                const targetContent = document.getElementById(seasonId);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });

        console.log('✓ Season tabs updated');
    }

    renderSeasonContent() {
        const introContainer = document.querySelector('.intro-container');
        if (!introContainer) return;

        // Remove existing season content
        const existingContent = introContainer.querySelectorAll('.season-content');
        existingContent.forEach(el => el.remove());

        // Create new season content
        this.data.introductionSection.seasons.forEach((season, index) => {
            const seasonDiv = document.createElement('div');
            seasonDiv.className = `season-content ${index === 0 ? 'active' : ''}`;
            seasonDiv.id = `season${index + 1}`;
            
            seasonDiv.innerHTML = `
                <!-- Info Grid -->
                <div class="info-grid">
                    <div class="info-box">
                        <span class="info-label">Studios</span>
                        <span class="info-value">${season.studio || 'N/A'}</span>
                    </div>
                    <div class="info-box">
                        <span class="info-label">Status</span>
                        <span class="info-value">${season.status || 'N/A'}</span>
                    </div>
                    <div class="info-box">
                        <span class="info-label">Format</span>
                        <span class="info-value">${season.format || 'TV Series'}</span>
                    </div>
                    <div class="info-box">
                        <span class="info-label">Episodes</span>
                        <span class="info-value">${season.episodes || 'N/A'}</span>
                    </div>
                    <div class="info-box">
                        <span class="info-label">Duration</span>
                        <span class="info-value">${season.duration || 'N/A'}</span>
                    </div>
                    <div class="info-box">
                        <span class="info-label">Language</span>
                        <span class="info-value">${season.language || 'Japanese'}</span>
                    </div>
                </div>
                
                <!-- Action Buttons -->
                <div class="action-buttons">
                    ${season.imdbRating ? `
                        <a href="#staff" class="special-btn">
                            <span>IMDB Rating: ${season.imdbRating}/10</span>
                            <div class="btn-arrow">▶</div>
                        </a>
                    ` : ''}
                    
                    <a href="#trailers" class="view-all-btn">
                        Watch Trailers
                    </a>
                </div>
            `;
            
            introContainer.appendChild(seasonDiv);
        });

        console.log('✓ Season content updated');
    }

    renderStaffSection() {
        // Handle both data structures: staffSection.staff OR direct staff array
        const staffArray = this.data.staffSection?.staff || this.data.staff || [];
        if (staffArray.length === 0) return;

        // Update global staffData for modal functionality
        window.staffData = staffArray.map(member => ({
            name: member.name,
            role: member.role,
            image: member.image || 'https://via.placeholder.com/400x600',
            characterId: member.image || 'https://via.placeholder.com/400x600',
            description: member.description || ''
        }));

        // Update staff list
        const staffList = document.querySelector('.staff-list-simple');
        if (staffList) {
            staffList.innerHTML = staffArray.map((member, index) => `
                <div class="staff-item-simple" data-staff="${index}" data-name="${member.name}" onclick="testStaffClick(${index})">
                    <span class="staff-role-tag">${member.role}</span>
                    <div class="staff-name-wrapper">
                        <span class="staff-member-name">${member.name}</span>
                        <span class="staff-icon"><img src="https://sh-anime.shochiku.co.jp/seihantai_anime/common3/images/v3_staff_balloon.svg" alt="comment"></span>
                    </div>
                </div>
            `).join('');
            console.log('✓ Staff section updated with', staffArray.length, 'members');
        }

        // Override testStaffClick function to use all data fields
        this.overrideStaffClickFunction();
    }

    overrideStaffClickFunction() {
        // Override the testStaffClick function to populate ALL modal fields
        window.testStaffClick = function(index) {
            console.log('Staff card clicked (enhanced):', index);
            window.currentStaffIndex = index;
            const data = window.staffData[index];
            const modal = document.getElementById('staffModalNew');
            
            if (data && modal) {
                // Update staff image
                const modalImage = document.getElementById('modalImageStaff');
                if (modalImage) {
                    modalImage.src = data.image;
                }
                
                // Update staff name
                const modalName = document.getElementById('staffModalNameNew');
                if (modalName) {
                    modalName.textContent = data.name;
                }
                
                // Update staff role
                const modalRole = document.getElementById('staffModalRoleNew');
                if (modalRole) {
                    modalRole.textContent = data.role;
                }
                
                // Update description
                const modalBody = document.getElementById('staffModalBodyNew');
                if (modalBody) {
                    modalBody.innerHTML = '<p>' + data.description + '</p>';
                }
                
                // Update character ID image
                const characterIdImg = document.getElementById('staffCharacterIdImage');
                if (characterIdImg) {
                    characterIdImg.src = data.characterId;
                }
                
                // Show modal
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
                console.log('✓ Staff modal opened with all data:', data);
            }
        };
        
        console.log('✓ Staff click function enhanced with all fields');
    }

    renderCastSection() {
        // Handle both data structures: castSection.cast OR direct cast array
        const castArray = this.data.castSection?.cast || this.data.cast || [];
        if (castArray.length === 0) return;

        // Update global castData for modal functionality with ALL fields
        window.castData = castArray.map(member => ({
            name: member.characterName,
            cv: member.voiceActor || member.actorName,
            image: member.characterImageHidden || member.characterImage || member.cardImage || 'https://via.placeholder.com/400x600',
            actorImage: member.actorImage || 'https://via.placeholder.com/400x600',
            characterId: member.characterId || member.characterLogo || 'https://via.placeholder.com/400x600',
            platformEntries: member.platformEntries || [],
            description: member.description || ''
        }));

        // Update cast grid
        const castGrid = document.querySelector('.cast-grid');
        if (castGrid) {
            castGrid.innerHTML = castArray.map((member, index) => `
                <div class="cast-card" data-cast="${index}" onclick="testCastClick(${index})" style="cursor: pointer;">
                    <button class="cast-btn" style="pointer-events: none;">
                        <div class="cast-icon">
                            <div class="cast-icon-bg"></div>
                            <img src="${member.cardImage || member.characterImage || 'https://via.placeholder.com/300x300'}" alt="${member.characterName}">
                        </div>
                        <p class="cast-name">${member.characterName}</p>
                    </button>
                </div>
            `).join('');
            console.log('✓ Cast section updated with', castArray.length, 'members');
        }

        // Override testCastClick function to use all data fields
        this.overrideCastClickFunction();
    }

    overrideCastClickFunction() {
        // Override the testCastClick function to populate ALL modal fields
        window.testCastClick = function(index) {
            console.log('Cast card clicked (enhanced):', index);
            window.currentCastIndex = index;
            const data = window.castData[index];
            const modal = document.getElementById('castModal');
            
            if (data && modal) {
                // Update character image (left side)
                const modalImage = document.getElementById('modalImageCast');
                if (modalImage) {
                    modalImage.src = data.image;
                }
                
                // Update character name
                const modalName = document.getElementById('modalNameCast');
                if (modalName) {
                    modalName.textContent = data.name;
                }
                
                // Update voice actor name
                const modalCV = document.getElementById('modalCVNameCast');
                if (modalCV) {
                    modalCV.textContent = data.cv;
                }
                
                // Update description - hide if no description
                const modalBody = document.getElementById('modalBodyCast');
                if (modalBody) {
                    if (data.description && data.description !== 'No description available.') {
                        modalBody.innerHTML = '<p>' + data.description + '</p>';
                        modalBody.style.display = 'block';
                    } else {
                        modalBody.style.display = 'none';
                    }
                }
                
                // Update actor/voice artist image (bottom right circle)
                const modalAvatar = document.getElementById('modalAvatarCast');
                if (modalAvatar) {
                    modalAvatar.src = data.actorImage;
                }
                
                // Update character ID image
                const characterIdImg = document.querySelector('#castModal .character-id img');
                if (characterIdImg) {
                    characterIdImg.src = data.characterId;
                }
                
                // Show modal
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
                console.log('✓ Cast modal opened with all data:', data);
            }
        };
        
        // Create openVAInfo function for voice artist tooltip
        window.openVAInfo = function(event) {
            const currentIndex = window.currentCastIndex || 0;
            const data = window.castData[currentIndex];
            const vaModal = document.getElementById('vaInfoModal');
            const vaContent = vaModal?.querySelector('.va-info-content');
            
            if (data && vaModal && vaContent) {
                // Store platform entries for navigation
                window.currentPlatformEntries = data.platformEntries || [];
                window.currentPlatformIndex = 0;
                
                // Show first platform entry
                updateVAPlatformInfo(0);
                
                // Show/hide dots based on number of platforms
                const dotsContainer = document.getElementById('vaPlatformDots');
                if (window.currentPlatformEntries.length > 1) {
                    dotsContainer.style.display = 'flex';
                    dotsContainer.innerHTML = window.currentPlatformEntries.map((_, index) => 
                        `<span class="va-platform-dot ${index === 0 ? 'active' : ''}" onclick="updateVAPlatformInfo(${index})"></span>`
                    ).join('');
                } else {
                    dotsContainer.style.display = 'none';
                }
                
                // Get the clicked icon position
                const icon = event?.currentTarget || document.querySelector('.cv-info-icon');
                if (icon) {
                    const rect = icon.getBoundingClientRect();
                    const isMobile = window.innerWidth <= 768;
                    const tooltipWidth = isMobile ? 220 : 240;
                    const tooltipHeight = isMobile ? 180 : 150;
                    
                    // Calculate position
                    let left, top;
                    let arrowClass = '';
                    
                    // Check if there's space on the right
                    if (rect.right + tooltipWidth + 20 < window.innerWidth) {
                        // Position to the right
                        left = rect.right + 15;
                        top = rect.top + (rect.height / 2) - (tooltipHeight / 2);
                        arrowClass = 'arrow-left';
                    } else if (rect.left - tooltipWidth - 20 > 0) {
                        // Position to the left
                        left = rect.left - tooltipWidth - 15;
                        top = rect.top + (rect.height / 2) - (tooltipHeight / 2);
                        arrowClass = 'arrow-right';
                    } else {
                        // Position above on mobile, below on desktop
                        left = rect.left + (rect.width / 2) - (tooltipWidth / 2);
                        if (isMobile) {
                            top = rect.top - tooltipHeight - 15;
                            arrowClass = 'arrow-bottom';
                        } else {
                            top = rect.bottom + 15;
                            arrowClass = 'arrow-top';
                        }
                    }
                    
                    // Ensure tooltip stays within viewport
                    left = Math.max(10, Math.min(left, window.innerWidth - tooltipWidth - 10));
                    top = Math.max(10, Math.min(top, window.innerHeight - tooltipHeight - 10));
                    
                    // Apply position
                    vaContent.style.left = left + 'px';
                    vaContent.style.top = top + 'px';
                    
                    // Remove old arrow classes and add new one
                    vaContent.classList.remove('arrow-left', 'arrow-right', 'arrow-top', 'arrow-bottom');
                    vaContent.classList.add(arrowClass);
                }
                
                // Show VA modal
                vaModal.classList.add('active');
                console.log('✓ VA Info tooltip opened:', data);
            }
        };
        
        // Create closeVAInfo function
        window.closeVAInfo = function() {
            const vaModal = document.getElementById('vaInfoModal');
            if (vaModal) {
                vaModal.classList.remove('active');
            }
        };
        
        // Update VA platform info based on index
        window.updateVAPlatformInfo = function(index) {
            window.currentPlatformIndex = index;
            const currentIndex = window.currentCastIndex || 0;
            const data = window.castData[currentIndex];
            
            const entry = window.currentPlatformEntries[index] || { platform: 'N/A', season: 'N/A', year: 'N/A' };
            
            // Update character name (stays same)
            const vaCharacter = document.getElementById('vaInfoCharacter');
            if (vaCharacter) vaCharacter.textContent = data.name;
            
            // Update platform info
            const vaPlatform = document.getElementById('vaInfoPlatform');
            if (vaPlatform) vaPlatform.textContent = entry.platform;
            
            const vaSeason = document.getElementById('vaInfoSeason');
            if (vaSeason) vaSeason.textContent = entry.season || 'N/A';
            
            const vaYear = document.getElementById('vaInfoYear');
            if (vaYear) vaYear.textContent = entry.year;
            
            // Update dots
            document.querySelectorAll('.va-platform-dot').forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
            });
        };
        
        console.log('✓ Cast click function enhanced with all fields');
        console.log('✓ VA Info popup functions created');
    }

    renderWhereToWatchSection() {
        if (!this.data.platformSection || !this.data.platformSection.platforms) {
            console.warn('⚠️ No platformSection data found');
            return;
        }

        const platformButtonsGrid = document.querySelector('.platform-buttons-grid');
        if (!platformButtonsGrid) {
            console.error('❌ Platform buttons grid element not found');
            return;
        }

        if (this.data.platformSection.platforms.length === 0) {
            platformButtonsGrid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1/-1;">No platforms available yet.</p>';
            return;
        }

        platformButtonsGrid.innerHTML = this.data.platformSection.platforms.map(platform => {
            const watchLink = platform.link || '#';
            
            return `
                <a href="${watchLink}" class="platform-button" target="_blank" rel="noopener">
                    ${platform.name}
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
                    </svg>
                </a>
            `;
        }).join('');

        console.log('✓ Where to Watch section updated with', this.data.platformSection.platforms.length, 'platforms');
    }

    renderPlatformSection() {
        if (!this.data.platformSection || !this.data.platformSection.platforms) return;

        const platformGrid = document.querySelector('.platform-grid');
        if (!platformGrid) return;

        if (this.data.platformSection.platforms.length === 0) {
            platformGrid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1/-1;">No platforms available yet.</p>';
            return;
        }

        platformGrid.innerHTML = this.data.platformSection.platforms.map(platform => {
            // Handle case where logo might be in 'link' field (dashboard bug)
            const logoUrl = platform.logo || '';
            const watchLink = platform.link || '#';
            
            return `
                <div class="platform-card">
                    <div class="platform-icon">
                        ${logoUrl ? 
                            `<img src="${logoUrl}" alt="${platform.name}">` : 
                            `<span style="font-size: 1.5rem; font-weight: bold; color: #133978;">${platform.name}</span>`
                        }
                    </div>
                    <h3 class="platform-name">${platform.name}</h3>
                    <p class="platform-desc">${platform.description || 'Stream now'}</p>
                    <a href="${watchLink}" class="platform-btn" target="_blank" rel="noopener">Watch Now</a>
                </div>
            `;
        }).join('');

        console.log('✓ Platform section updated with', this.data.platformSection.platforms.length, 'platforms');
    }

    renderTrailersSection() {
        const trailersContainer = document.querySelector('.trailers-container');
        if (!trailersContainer) return;

        const videoGrid = trailersContainer.querySelector('.video-grid');
        if (!videoGrid) return;

        let videosHTML = '';
        
        // Render trailers
        if (this.data.trailers && this.data.trailers.length > 0) {
            this.data.trailers.forEach(video => {
                const embedUrl = `https://www.youtube.com/embed/${video.videoId}`;
                videosHTML += `
                    <div class="video-card">
                        <div class="video-thumbnail">
                            <iframe src="${embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                        </div>
                        <h3 class="video-title">${video.title}</h3>
                    </div>
                `;
            });
        }
        
        // Render review videos
        if (this.data.reviewVideos && this.data.reviewVideos.length > 0) {
            this.data.reviewVideos.forEach(video => {
                const embedUrl = `https://www.youtube.com/embed/${video.videoId}`;
                videosHTML += `
                    <div class="video-card">
                        <div class="video-thumbnail">
                            <iframe src="${embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                        </div>
                        <h3 class="video-title">${video.title}</h3>
                    </div>
                `;
            });
        }
        
        if (videosHTML) {
            videoGrid.innerHTML = videosHTML;
            console.log('✓ Trailers & Media section updated');
        } else {
            videoGrid.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No videos available</p>';
        }
    }

}

// Initialize loader when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const loader = new PostDataLoader();
    loader.init();
});

// Also expose globally for debugging
window.PostDataLoader = PostDataLoader;
