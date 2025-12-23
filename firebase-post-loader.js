/* ============================================
   FIREBASE POST LOADER
   Loads post data from Firebase Firestore
   ============================================ */

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyCl0DY5AYXBvJFyGWp2Kd6_o5bgRUFdfZ4",
    authDomain: "teluguanimedatabase.firebaseapp.com",
    projectId: "teluguanimedatabase",
    storageBucket: "teluguanimedatabase.firebasestorage.app",
    messagingSenderId: "580991127836",
    appId: "1:580991127836:web:a4f252d2e5e6b2eb256ad9",
    measurementId: "G-GJTPMETEEW"
};

class FirebasePostLoader {
    constructor() {
        this.db = null;
        this.initialized = false;
    }

    // Initialize Firebase
    async initialize() {
        try {
            const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js');
            const { getFirestore, collection, getDocs, doc, getDoc, query, where } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
            
            const app = initializeApp(firebaseConfig);
            this.db = getFirestore(app);
            this.firestoreFunctions = { collection, getDocs, doc, getDoc, query, where };
            this.initialized = true;
            
            console.log('✓ Firebase initialized for post page');
            return true;
        } catch (error) {
            console.warn('⚠️ Firebase not available:', error);
            return false;
        }
    }

    // Get post by ID
    async getPostById(postId) {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!this.initialized) {
            console.log('Using fallback to post-data.json');
            return null;
        }

        try {
            const { collection, getDocs, query, where } = this.firestoreFunctions;
            const q = query(collection(this.db, 'posts'), where('postId', '==', parseInt(postId)));
            const querySnapshot = await getDocs(q);
            
            if (!querySnapshot.empty) {
                const doc = querySnapshot.docs[0];
                console.log('✓ Loaded post from Firebase:', postId);
                return { firebaseId: doc.id, ...doc.data() };
            }
            
            console.log('Post not found in Firebase, using fallback');
            return null;
        } catch (error) {
            console.error('Error loading from Firebase:', error);
            return null;
        }
    }

    // Get all posts
    async getAllPosts() {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!this.initialized) {
            return [];
        }

        try {
            const { collection, getDocs } = this.firestoreFunctions;
            const querySnapshot = await getDocs(collection(this.db, 'posts'));
            
            const posts = [];
            querySnapshot.forEach((doc) => {
                posts.push({ firebaseId: doc.id, ...doc.data() });
            });
            
            console.log('✓ Loaded posts from Firebase:', posts.length);
            return posts;
        } catch (error) {
            console.error('Error loading posts:', error);
            return [];
        }
    }

    // Get all artists
    async getAllArtists() {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!this.initialized) {
            return [];
        }

        try {
            const { collection, getDocs } = this.firestoreFunctions;
            const querySnapshot = await getDocs(collection(this.db, 'artists'));
            
            const artists = [];
            querySnapshot.forEach((doc) => {
                artists.push({ firebaseId: doc.id, ...doc.data() });
            });
            
            console.log('✓ Loaded artists from Firebase:', artists.length);
            return artists;
        } catch (error) {
            console.error('Error loading artists:', error);
            return [];
        }
    }
}

// Create global instance
window.firebasePostLoader = new FirebasePostLoader();

// Export for use in other scripts
export default FirebasePostLoader;
