// Desktop Menu button toggle
const menuBtn = document.getElementById('menuBtn');
const menuOverlay = document.getElementById('menuOverlay');

if (menuBtn) {
    menuBtn.addEventListener('click', () => {
        menuOverlay.classList.toggle('active');
        menuBtn.classList.toggle('active');
    });
}

// Mobile Menu button toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        menuOverlay.classList.toggle('active');
        mobileMenuBtn.classList.toggle('active');
    });
}

// Mobile Search button toggle
const mobileSearchBtn = document.getElementById('mobileSearchBtn');
const mobileSearchDropdown = document.getElementById('mobileSearchDropdown');

if (mobileSearchBtn && mobileSearchDropdown) {
    mobileSearchBtn.addEventListener('click', () => {
        mobileSearchDropdown.classList.toggle('active');
    });
    
    // Close search dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!mobileSearchBtn.contains(e.target) && !mobileSearchDropdown.contains(e.target)) {
            mobileSearchDropdown.classList.remove('active');
        }
    });
}

// Close menu when clicking on a link
document.querySelectorAll('.menu-link').forEach(link => {
    link.addEventListener('click', () => {
        menuOverlay.classList.remove('active');
        if (menuBtn) menuBtn.classList.remove('active');
        if (mobileMenuBtn) mobileMenuBtn.classList.remove('active');
    });
});

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Anime slider - sliding transition
let currentAnime = 0;
const animeSlides = document.querySelectorAll('.anime-slide');
const indicators = document.querySelectorAll('.indicator');

// Set initial state
animeSlides[0].classList.add('active');

function showAnime(index) {
    // Remove prev class from all
    animeSlides.forEach(slide => slide.classList.remove('prev'));
    
    // Add prev class to current slide
    animeSlides[currentAnime].classList.add('prev');
    animeSlides[currentAnime].classList.remove('active');
    
    // Activate new slide
    animeSlides[index].classList.remove('prev');
    animeSlides[index].classList.add('active');
    
    // Update indicators
    indicators.forEach(ind => ind.classList.remove('active'));
    indicators[index].classList.add('active');
    
    currentAnime = index;
}

function nextAnime() {
    const nextIndex = (currentAnime + 1) % animeSlides.length;
    showAnime(nextIndex);
}

// Indicator controls
indicators.forEach(indicator => {
    indicator.addEventListener('click', () => {
        const newIndex = parseInt(indicator.getAttribute('data-index'));
        showAnime(newIndex);
    });
});

// Auto slide every 15 seconds
setInterval(nextAnime, 15000);

// Mobile Villain Slider - Crunchyroll Style
let currentVillain = 0;
const villainCards = document.querySelectorAll('.villain-card');
const villainIndicators = document.querySelectorAll('.villain-indicator');

if (villainCards.length > 0) {
    // Set initial state
    villainCards[0].classList.add('active');

    function showVillain(index) {
        // Remove prev class from all
        villainCards.forEach(card => card.classList.remove('prev'));
        
        // Add prev class to current card
        villainCards[currentVillain].classList.add('prev');
        villainCards[currentVillain].classList.remove('active');
        
        // Activate new card
        villainCards[index].classList.remove('prev');
        villainCards[index].classList.add('active');
        
        // Update indicators
        villainIndicators.forEach(ind => ind.classList.remove('active'));
        villainIndicators[index].classList.add('active');
        
        currentVillain = index;
    }

    function nextVillain() {
        const nextIndex = (currentVillain + 1) % villainCards.length;
        showVillain(nextIndex);
    }

    // Indicator controls
    villainIndicators.forEach(indicator => {
        indicator.addEventListener('click', () => {
            const newIndex = parseInt(indicator.getAttribute('data-index'));
            showVillain(newIndex);
        });
    });

    // Auto slide every 8 seconds
    setInterval(nextVillain, 8000);

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    const villainSlider = document.getElementById('villainSlider');

    if (villainSlider) {
        villainSlider.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        villainSlider.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });

        function handleSwipe() {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    // Swipe left - next
                    nextVillain();
                } else {
                    // Swipe right - previous
                    const prevIndex = (currentVillain - 1 + villainCards.length) % villainCards.length;
                    showVillain(prevIndex);
                }
            }
        }
    }
}



// Scroll to top button
const scrollToTopBtn = document.getElementById('scrollToTop');

if (scrollToTopBtn) {
    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Smooth scroll for sidebar navigation - INTERSECTION OBSERVER VERSION
document.addEventListener('DOMContentLoaded', function() {
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    const sections = document.querySelectorAll('section[id]');
    
    console.log('Nav items:', navItems.length);
    console.log('Sections:', sections.length);
    
    // Click handler for navigation
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Intersection Observer for scroll spy
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0
    };
    
    let currentActive = null;
    
    const observerCallback = (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                console.log('Section visible:', sectionId);
                
                // Remove active from all
                navItems.forEach(item => item.classList.remove('active'));
                
                // Add active to matching nav item
                navItems.forEach(item => {
                    if (item.getAttribute('href') === '#' + sectionId) {
                        item.classList.add('active');
                        currentActive = sectionId;
                    }
                });
            }
        });
    };
    
    const observer = new IntersectionObserver(observerCallback, observerOptions);
    
    // Observe all sections
    sections.forEach(section => {
        observer.observe(section);
    });
});


// Media Tabs and Video Modal Functionality - FIXED
window.addEventListener('load', function() {
    setTimeout(function() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const videoCards = document.querySelectorAll('.video-card');
        
        console.log('Tab buttons found:', tabBtns.length);
        console.log('Video cards found:', videoCards.length);
        
        if (tabBtns.length === 0 || videoCards.length === 0) {
            console.error('Tabs or video cards not found!');
            return;
        }
        
        tabBtns.forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const category = this.getAttribute('data-tab');
                console.log('Tab clicked:', category);
                
                // Remove active class from all tabs
                tabBtns.forEach(function(tab) {
                    tab.classList.remove('active');
                });
                
                // Add active class to clicked tab
                this.classList.add('active');
                
                // Filter videos
                videoCards.forEach(function(card) {
                    if (category === 'all') {
                        card.style.display = 'block';
                    } else {
                        const cardCategory = card.getAttribute('data-category');
                        if (cardCategory === category) {
                            card.style.display = 'block';
                        } else {
                            card.style.display = 'none';
                        }
                    }
                });
            });
        });
        
        // Video Modal Functionality
        const videoModal = document.getElementById('videoModal');
        const videoPlayer = document.getElementById('videoPlayer');
        const closeVideoBtn = document.getElementById('closeVideoModal');
        
        // Add click event to all video cards
        videoCards.forEach(function(card) {
            card.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const iframe = this.querySelector('iframe');
                if (iframe) {
                    const videoSrc = iframe.src;
                    if (videoPlayer && videoModal) {
                        videoPlayer.src = videoSrc + '?autoplay=1';
                        videoModal.style.display = 'flex';
                    }
                }
            });
        });
        
        // Close modal
        if (closeVideoBtn) {
            closeVideoBtn.addEventListener('click', function() {
                videoModal.style.display = 'none';
                videoPlayer.src = '';
            });
        }
        
        // Close on background click
        if (videoModal) {
            videoModal.addEventListener('click', function(e) {
                if (e.target === videoModal) {
                    videoModal.style.display = 'none';
                    videoPlayer.src = '';
                }
            });
        }
        
        // Close on ESC key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && videoModal && videoModal.style.display === 'flex') {
                videoModal.style.display = 'none';
                videoPlayer.src = '';
            }
        });
        
        console.log('Media tabs and video modal initialized successfully!');
    }, 500);
});

// Simple Character Popup - WORKING VERSION
window.addEventListener('load', function() {
    console.log('Popup script loading...');
    
    const popup = document.getElementById('simplePopup');
    const closeBtn = document.querySelector('.popup-close');
    const characterCards = document.querySelectorAll('.character-card');
    
    console.log('Found popup:', popup);
    console.log('Found cards:', characterCards.length);
    
    if (!popup) {
        console.error('Popup element not found!');
        return;
    }
    
    // Add click event to all character cards
    characterCards.forEach((card, index) => {
        card.style.cursor = 'pointer';
        
        card.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Card clicked:', index);
            
            const name = this.getAttribute('data-name') || 'Unknown Character';
            const role = this.getAttribute('data-role') || 'Character';
            const info = this.getAttribute('data-info') || 'No information available.';
            
            console.log('Showing popup for:', name);
            
            document.getElementById('popupName').textContent = name;
            document.getElementById('popupRole').textContent = role;
            document.getElementById('popupInfo').textContent = info;
            
            popup.style.display = 'flex';
            popup.classList.add('show');
        });
    });
    
    // Close popup when clicking X
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            console.log('Closing popup');
            popup.style.display = 'none';
            popup.classList.remove('show');
        });
    }
    
    // Close popup when clicking outside
    popup.addEventListener('click', function(e) {
        if (e.target === popup) {
            console.log('Closing popup (outside click)');
            popup.style.display = 'none';
            popup.classList.remove('show');
        }
    });
    
    console.log('Popup system ready!');
});


// Search Functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.querySelector('.search-input');
    const searchButton = document.querySelector('.search-button');
    const movieCards = document.querySelectorAll('.movie-card');
    
    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        movieCards.forEach(card => {
            const title = card.querySelector('.movie-title').textContent.toLowerCase();
            const year = card.querySelector('.year-badge')?.textContent.toLowerCase() || '';
            const season = card.querySelector('.season-badge')?.textContent.toLowerCase() || '';
            
            // Check if search term matches title, year, or season
            if (title.includes(searchTerm) || year.includes(searchTerm) || season.includes(searchTerm)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
        
        // If search is empty, show all cards
        if (searchTerm === '') {
            movieCards.forEach(card => {
                card.style.display = 'block';
            });
        }
    }
    
    // Search on button click
    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }
    
    // Search on Enter key
    if (searchInput) {
        searchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // Real-time search as user types
        searchInput.addEventListener('input', performSearch);
    }
});


// New Staff & Cast Modal Functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('=== Staff & Cast Modal Script Loading ===');
    
    // Staff Data
    const staffData = [
        {
            name: "Director Name",
            role: "Director",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Director",
            description: "An experienced director with a passion for bringing stories to life. Known for creating visually stunning and emotionally compelling anime series."
        },
        {
            name: "Producer Name",
            role: "Producer",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Producer",
            description: "A dedicated producer who oversees all aspects of production, ensuring the highest quality in every episode."
        },
        {
            name: "Script Writer",
            role: "Script Writer",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Writer",
            description: "A talented writer who crafts engaging narratives and memorable dialogue that resonates with audiences."
        },
        {
            name: "Character Designer",
            role: "Character Design",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Designer",
            description: "A creative artist responsible for designing unique and memorable characters that define the series."
        },
        {
            name: "Animation Director",
            role: "Animation Director",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Animation",
            description: "Leads the animation team to create fluid and dynamic movement that brings characters to life."
        },
        {
            name: "Music Composer",
            role: "Music Composer",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Music",
            description: "Composes original soundtracks that enhance the emotional impact of every scene."
        },
        {
            name: "Art Director",
            role: "Art Director",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Art",
            description: "Oversees the visual style and artistic direction, creating stunning backgrounds and environments."
        },
        {
            name: "Sound Director",
            role: "Sound Director",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Sound",
            description: "Manages all audio elements including voice acting, sound effects, and music integration."
        }
    ];

    // Cast Data - Simple Design
    const castData = [
        {
            nameJP: "本城寺莉香",
            cv: "早見沙織",
            image: "https://images.microcms-assets.io/assets/38fdaa7314784b2d8ae9c5f0b16c202d/9b3eb43d035446c0985686e3e20f7c83/chara_img1-2.png",
            description: "早行代宝石店での立派な宝石商。私のような生き方をしたいと思う人の中では注目中。相当生真面目で、物に生きることもあるが、心の中では注目中。"
        },
        {
            nameJP: "桜井美咲",
            cv: "花澤香菜",
            image: "https://images.microcms-assets.io/assets/38fdaa7314784b2d8ae9c5f0b16c202d/87ae0689e1094b788f59c36f0be4bf2a/chara_img2-2.png",
            description: "明るく元気な性格で、周りを笑顔にする力を持つ。友達思いで、困っている人を放っておけない優しい心の持ち主。"
        },
        {
            nameJP: "高橋結衣",
            cv: "水瀬いのり",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+3",
            description: "クールで冷静な性格だが、内に秘めた情熱を持つ。完璧主義者で、何事にも全力で取り組む姿勢が印象的。"
        },
        {
            nameJP: "田中健太",
            cv: "梶裕貴",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+4",
            description: "頼れるリーダー的存在。冷静な判断力と行動力を兼ね備え、チームをまとめる力がある。"
        },
        {
            nameJP: "佐藤愛",
            cv: "悠木碧",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+5",
            description: "天真爛漫で明るい性格。誰とでもすぐに仲良くなれる社交的な一面を持つ。"
        },
        {
            nameJP: "山田太郎",
            cv: "杉田智和",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+6",
            description: "ベテランの経験を持つ頼れる存在。落ち着いた雰囲気で周囲を安心させる。"
        },
        {
            nameJP: "鈴木花子",
            cv: "釘宮理恵",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+7",
            description: "小柄だが芯の強い性格。負けず嫌いで、どんな困難にも立ち向かう勇気を持つ。"
        },
        {
            nameJP: "伊藤誠",
            cv: "石田彰",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+8",
            description: "謎多き人物。その真意は誰にもわからないが、重要な場面で力を発揮する。"
        }
    ];

    // Modal Elements
    const castModal = document.getElementById('castModal');
    const staffModalNew = document.getElementById('staffModalNew');
    const modalImageCast = document.getElementById('modalImageCast');
    const modalAvatarCast = document.getElementById('modalAvatarCast');
    const modalCVNameCast = document.getElementById('modalCVNameCast');
    const modalNameCast = document.getElementById('modalNameCast');
    const modalBodyCast = document.getElementById('modalBodyCast');

    const modalImageStaff = document.getElementById('modalImageStaff');
    const staffModalRoleNew = document.getElementById('staffModalRoleNew');
    const staffModalNameNew = document.getElementById('staffModalNameNew');
    const staffModalBodyNew = document.getElementById('staffModalBodyNew');
    
    // Navigation arrows
    const modalPrevCast = document.getElementById('modalPrevCast');
    const modalNextCast = document.getElementById('modalNextCast');
    const modalPrevStaff = document.getElementById('modalPrevStaff');
    const modalNextStaff = document.getElementById('modalNextStaff');
    
    let currentCastIndex = 0;
    let currentStaffIndex = 0;
    
    console.log('Modal elements found:');
    console.log('- castModal:', castModal);
    console.log('- staffModalNew:', staffModalNew);
    console.log('- modalImageCast:', modalImageCast);

    // Staff Card Click Handler
    const staffCards = document.querySelectorAll('.staff-section-wrapper .cast-card');
    console.log('Found staff cards:', staffCards.length);
    staffCards.forEach((card, index) => {
        card.addEventListener('click', () => {
            console.log('Staff card clicked:', index);
            currentStaffIndex = index;
            const data = staffData[index];
            if (data) {
                console.log('Opening staff modal with data:', data);
                openStaffModal(data);
            }
        });
    });

    // Cast Card Click Handler
    const castCards = document.querySelectorAll('.cast-section-wrapper .cast-card');
    console.log('Found cast cards:', castCards.length);
    castCards.forEach((card, index) => {
        card.addEventListener('click', () => {
            console.log('Cast card clicked:', index);
            currentCastIndex = index;
            const data = castData[index];
            if (data) {
                console.log('Opening cast modal with data:', data);
                openCastModal(data);
            }
        });
    });
    
    // Navigation Arrow Handlers
    if (modalPrevCast) {
        modalPrevCast.addEventListener('click', (e) => {
            e.stopPropagation();
            currentCastIndex = (currentCastIndex - 1 + castData.length) % castData.length;
            openCastModal(castData[currentCastIndex]);
        });
    }
    
    if (modalNextCast) {
        modalNextCast.addEventListener('click', (e) => {
            e.stopPropagation();
            currentCastIndex = (currentCastIndex + 1) % castData.length;
            openCastModal(castData[currentCastIndex]);
        });
    }
    
    if (modalPrevStaff) {
        modalPrevStaff.addEventListener('click', (e) => {
            e.stopPropagation();
            currentStaffIndex = (currentStaffIndex - 1 + staffData.length) % staffData.length;
            openStaffModal(staffData[currentStaffIndex]);
        });
    }
    
    if (modalNextStaff) {
        modalNextStaff.addEventListener('click', (e) => {
            e.stopPropagation();
            currentStaffIndex = (currentStaffIndex + 1) % staffData.length;
            openStaffModal(staffData[currentStaffIndex]);
        });
    }

    // Open Cast Modal
    function openCastModal(data) {
        console.log('openCastModal called with:', data);
        
        if (modalImageCast) modalImageCast.src = data.image;
        if (modalAvatarCast) modalAvatarCast.src = data.image;
        if (modalCVNameCast) modalCVNameCast.textContent = data.cv;
        if (modalNameCast) modalNameCast.textContent = data.nameJP;
        if (modalBodyCast) modalBodyCast.innerHTML = `<p>${data.description}</p>`;
        
        if (castModal) {
            castModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    // Open Staff Modal
    function openStaffModal(data) {
        console.log('openStaffModal called with:', data);
        console.log('staffModalNew element:', staffModalNew);
        
        if (modalImageStaff) modalImageStaff.src = data.image;
        if (staffModalRoleNew) staffModalRoleNew.textContent = data.role;
        if (staffModalNameNew) staffModalNameNew.textContent = data.name;
        if (staffModalBodyNew) staffModalBodyNew.innerHTML = `<p>${data.description}</p>`;
        
        if (staffModalNew) {
            staffModalNew.classList.add('active');
            document.body.style.overflow = 'hidden';
            console.log('Staff modal opened! Classes:', staffModalNew.className);
        } else {
            console.error('staffModalNew element not found!');
        }
    }

    // Close Modal Function
    function closeModal(modal) {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    // Close Button Click Handlers
    const closeButtons = document.querySelectorAll('.modal-close-cast');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(castModal);
            closeModal(staffModalNew);
        });
    });

    // Overlay Click Handlers
    const overlays = document.querySelectorAll('.modal-overlay-cast');
    overlays.forEach(overlay => {
        overlay.addEventListener('click', () => {
            closeModal(castModal);
            closeModal(staffModalNew);
        });
    });

    // Escape Key Handler
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal(castModal);
            closeModal(staffModalNew);
        }
    });

    // Prevent modal content click from closing
    document.querySelectorAll('.modal-content-cast').forEach(content => {
        content.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });

    console.log('New Staff & Cast functionality loaded successfully');
});

// Global helper functions for onclick handlers
function testStaffClick(index) {
    console.log('testStaffClick called with index:', index);
    const event = new CustomEvent('staffCardClick', { detail: { index: index } });
    document.dispatchEvent(event);
    
    // Directly trigger the modal
    const staffData = [
        {
            name: "Director Name",
            role: "Director",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Director",
            description: "An experienced director with a passion for bringing stories to life. Known for creating visually stunning and emotionally compelling anime series."
        },
        {
            name: "Producer Name",
            role: "Producer",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Producer",
            description: "A dedicated producer who oversees all aspects of production, ensuring the highest quality in every episode."
        },
        {
            name: "Script Writer",
            role: "Script Writer",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Writer",
            description: "A talented writer who crafts engaging narratives and memorable dialogue that resonates with audiences."
        },
        {
            name: "Character Designer",
            role: "Character Design",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Designer",
            description: "A creative artist responsible for designing unique and memorable characters that define the series."
        },
        {
            name: "Animation Director",
            role: "Animation Director",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Animation",
            description: "Leads the animation team to create fluid and dynamic movement that brings characters to life."
        },
        {
            name: "Music Composer",
            role: "Music Composer",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Music",
            description: "Composes original soundtracks that enhance the emotional impact of every scene."
        },
        {
            name: "Art Director",
            role: "Art Director",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Art",
            description: "Oversees the visual style and artistic direction, creating stunning backgrounds and environments."
        },
        {
            name: "Sound Director",
            role: "Sound Director",
            image: "https://via.placeholder.com/400x600/d7004a/ffffff?text=Sound",
            description: "Manages all audio elements including voice acting, sound effects, and music integration."
        }
    ];
    
    const staffModalNew = document.getElementById('staffModalNew');
    const modalImageStaff = document.getElementById('modalImageStaff');
    const staffModalRoleNew = document.getElementById('staffModalRoleNew');
    const staffModalNameNew = document.getElementById('staffModalNameNew');
    const staffModalBodyNew = document.getElementById('staffModalBodyNew');
    
    const data = staffData[index];
    if (data && staffModalNew) {
        if (modalImageStaff) modalImageStaff.src = data.image;
        if (staffModalRoleNew) staffModalRoleNew.textContent = data.role;
        if (staffModalNameNew) staffModalNameNew.textContent = data.name;
        if (staffModalBodyNew) staffModalBodyNew.innerHTML = `<p>${data.description}</p>`;
        
        staffModalNew.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function testCastClick(index) {
    console.log('testCastClick called with index:', index);
    
    const castData = [
        {
            nameJP: "本城寺莉香",
            cv: "早見沙織",
            image: "https://images.microcms-assets.io/assets/38fdaa7314784b2d8ae9c5f0b16c202d/9b3eb43d035446c0985686e3e20f7c83/chara_img1-2.png",
            description: "早行代宝石店での立派な宝石商。私のような生き方をしたいと思う人の中では注目中。相当生真面目で、物に生きることもあるが、心の中では注目中。"
        },
        {
            nameJP: "桜井美咲",
            cv: "花澤香菜",
            image: "https://images.microcms-assets.io/assets/38fdaa7314784b2d8ae9c5f0b16c202d/87ae0689e1094b788f59c36f0be4bf2a/chara_img2-2.png",
            description: "明るく元気な性格で、周りを笑顔にする力を持つ。友達思いで、困っている人を放っておけない優しい心の持ち主。"
        },
        {
            nameJP: "高橋結衣",
            cv: "水瀬いのり",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+3",
            description: "クールで冷静な性格だが、内に秘めた情熱を持つ。完璧主義者で、何事にも全力で取り組む姿勢が印象的。"
        },
        {
            nameJP: "田中健太",
            cv: "梶裕貴",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+4",
            description: "頼れるリーダー的存在。冷静な判断力と行動力を兼ね備え、チームをまとめる力がある。"
        },
        {
            nameJP: "佐藤愛",
            cv: "悠木碧",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+5",
            description: "天真爛漫で明るい性格。誰とでもすぐに仲良くなれる社交的な一面を持つ。"
        },
        {
            nameJP: "山田太郎",
            cv: "杉田智和",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+6",
            description: "ベテランの経験を持つ頼れる存在。落ち着いた雰囲気で周囲を安心させる。"
        },
        {
            nameJP: "鈴木花子",
            cv: "釘宮理恵",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+7",
            description: "小柄だが芯の強い性格。負けず嫌いで、どんな困難にも立ち向かう勇気を持つ。"
        },
        {
            nameJP: "伊藤誠",
            cv: "石田彰",
            image: "https://via.placeholder.com/400x600/f5f5f5/333333?text=Character+8",
            description: "謎多き人物。その真意は誰にもわからないが、重要な場面で力を発揮する。"
        }
    ];
    
    const castModal = document.getElementById('castModal');
    const modalImageCast = document.getElementById('modalImageCast');
    const modalAvatarCast = document.getElementById('modalAvatarCast');
    const modalCVNameCast = document.getElementById('modalCVNameCast');
    const modalNameCast = document.getElementById('modalNameCast');
    const modalBodyCast = document.getElementById('modalBodyCast');
    
    const data = castData[index];
    if (data && castModal) {
        if (modalImageCast) modalImageCast.src = data.image;
        if (modalAvatarCast) modalAvatarCast.src = data.image;
        if (modalCVNameCast) modalCVNameCast.textContent = data.cv;
        if (modalNameCast) modalNameCast.textContent = data.nameJP;
        if (modalBodyCast) modalBodyCast.innerHTML = `<p>${data.description}</p>`;
        
        castModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}


// Voice Artist Info Modal Functions
function openVAInfo() {
    const vaModal = document.getElementById('vaInfoModal');
    if (vaModal) {
        vaModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeVAInfo() {
    const vaModal = document.getElementById('vaInfoModal');
    if (vaModal) {
        vaModal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Close VA modal on overlay click
document.addEventListener('DOMContentLoaded', function() {
    const vaModal = document.getElementById('vaInfoModal');
    if (vaModal) {
        vaModal.addEventListener('click', function(e) {
            if (e.target === vaModal) {
                closeVAInfo();
            }
        });
    }
});


// Load Posts from post-data.json
document.addEventListener('DOMContentLoaded', async function() {
    await loadFeaturedPosts();
});

async function loadFeaturedPosts() {
    try {
        // Try loading from Firebase first
        if (window.firebasePostLoader) {
            console.log('🔄 Loading posts from Firebase...');
            const firebasePosts = await window.firebasePostLoader.getAllPosts();
            
            if (firebasePosts && firebasePosts.length > 0) {
                console.log(`✅ Loaded ${firebasePosts.length} posts from Firebase`);
                renderPosts(firebasePosts);
                return;
            }
        }
        
        // Fallback to post-data.json
        console.log('📥 Loading from post-data.json (fallback)...');
        const response = await fetch('post-data.json');
        const postData = await response.json();
        
        // Handle both single object and array
        const posts = Array.isArray(postData) ? postData : [postData];
        renderPosts(posts);
        
    } catch (error) {
        console.error('❌ Error loading posts:', error);
    }
}

function renderPosts(posts) {
    const movieGrid = document.getElementById('movieGrid');
    if (!movieGrid) return;
    
    // Clear existing content
    movieGrid.innerHTML = '';
    
    posts.forEach(postData => {
        // Check if cardInfo exists
        if (postData.cardInfo && postData.postId) {
            const cardHTML = `
                <a href="post.html?id=${postData.postId}" class="movie-card">
                    <img class="movie-poster" src="${postData.cardInfo.posterImage}" alt="${postData.cardInfo.title}">
                    <div class="movie-info">
                        <h3 class="movie-title">${postData.cardInfo.title}</h3>
                        <div class="movie-meta">
                            <span class="year-badge">${postData.cardInfo.yearBadge}</span>
                            <span class="season-badge">${postData.cardInfo.seasonBadge}</span>
                        </div>
                    </div>
                </a>
            `;
            
            movieGrid.innerHTML += cardHTML;
        }
    });
    
    console.log(`✅ Rendered ${posts.length} post(s)`);
}
