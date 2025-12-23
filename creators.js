// Content Creators Page JavaScript
console.log('Content Creators page loaded');

// Slider functionality
const track = document.querySelector('.creators-track');
const leftArrow = document.querySelector('.arrow-left');
const rightArrow = document.querySelector('.arrow-right');

let currentPosition = 0;
const cardWidth = 175; // 160px card + 15px gap
const visibleCards = 5;

// Right arrow click
rightArrow.addEventListener('click', () => {
    const maxScroll = -(track.children.length - visibleCards) * cardWidth;
    if (currentPosition > maxScroll) {
        currentPosition -= cardWidth;
        track.style.transform = `translateX(${currentPosition}px)`;
    }
});

// Left arrow click
leftArrow.addEventListener('click', () => {
    if (currentPosition < 0) {
        currentPosition += cardWidth;
        track.style.transform = `translateX(${currentPosition}px)`;
    }
});

// Creator data with social links
const creatorsData = {
    'Creator 1': {
        instagram: 'https://instagram.com/creator1',
        youtube: 'https://youtube.com/@creator1',
        linkedin: 'https://linkedin.com/in/creator1'
    },
    'Creator 2': {
        instagram: 'https://instagram.com/creator2',
        youtube: 'https://youtube.com/@creator2',
        linkedin: 'https://linkedin.com/in/creator2'
    },
    'Creator 3': {
        instagram: 'https://instagram.com/creator3',
        youtube: 'https://youtube.com/@creator3',
        linkedin: 'https://linkedin.com/in/creator3'
    },
    'Creator 4': {
        instagram: 'https://instagram.com/creator4',
        youtube: 'https://youtube.com/@creator4',
        linkedin: 'https://linkedin.com/in/creator4'
    },
    'Creator 5': {
        instagram: 'https://instagram.com/creator5',
        youtube: 'https://youtube.com/@creator5',
        linkedin: 'https://linkedin.com/in/creator5'
    },
    'Creator 6': {
        instagram: 'https://instagram.com/creator6',
        youtube: 'https://youtube.com/@creator6',
        linkedin: 'https://linkedin.com/in/creator6'
    }
};

// Creator card click functionality
const creatorCards = document.querySelectorAll('.creator-card');
const topAnimeSection = document.getElementById('topAnimeSection');
const selectedCreatorAvatar = document.getElementById('selectedCreatorAvatar');
const selectedCreatorName = document.getElementById('selectedCreatorName');
const creatorSocialName = document.getElementById('creatorSocialName');

creatorCards.forEach((card, index) => {
    card.addEventListener('click', () => {
        // Get creator info
        const avatar = card.querySelector('.creator-avatar img').src;
        const nameJp = card.querySelector('.creator-name-jp').textContent;
        const nameEn = card.querySelector('.creator-name-en').textContent;
        
        // Update selected creator info
        selectedCreatorAvatar.src = avatar;
        selectedCreatorName.textContent = nameJp;
        creatorSocialName.textContent = nameJp;
        
        // Update social links
        const creatorKey = `Creator ${index + 1}`;
        const socialData = creatorsData[creatorKey];
        
        if (socialData) {
            document.querySelector('.social-link.instagram').href = socialData.instagram;
            document.querySelector('.social-link.youtube').href = socialData.youtube;
            document.querySelector('.social-link.linkedin').href = socialData.linkedin;
        }
        
        // Show top anime section
        topAnimeSection.style.display = 'block';
        
        // Smooth scroll to section
        topAnimeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});
