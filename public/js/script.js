document.addEventListener('DOMContentLoaded', () => {
    console.log("🚀 DOM Content Loaded - Script starting...");

    // Initialize variables
    const newsForm = document.getElementById('newsForm');
    const newsArticlesContainer = document.getElementById('newsArticles');
    const messageBox = document.getElementById('messageBox');

    // Image Carousel Functionality with detailed debugging
    console.log("🎠 Starting carousel initialization...");
    
    const carouselTrack = document.querySelector('.carousel-track');
    const carouselImages = document.querySelectorAll('.carousel-image');
    
    console.log("🔍 Carousel elements found:");
    console.log("   - Track element:", carouselTrack);
    console.log("   - Images found:", carouselImages.length);
    console.log("   - Images:", carouselImages);
    
    if (carouselTrack && carouselImages.length > 0) {
        console.log("✅ Carousel elements found, proceeding with initialization...");
        
        const imageCount = carouselImages.length;
        let currentImageIndex = 0;
        const scrollInterval = 4000; // 4 seconds
        
        console.log(`📊 Carousel config: ${imageCount} images, ${scrollInterval}ms interval`);
        
        // Set the initial width of the track based on the number of images
        carouselTrack.style.width = `${imageCount * 100}%`;
        console.log(`🎯 Set track width to: ${imageCount * 100}%`);
        
        // Set each image width
        carouselImages.forEach((img, index) => {
            img.style.width = `${100 / imageCount}%`;
            img.style.flexShrink = '0';
            console.log(`🖼️ Image ${index + 1}: Set width to ${100 / imageCount}%`);
            
            // Check if image src exists and is loading
            if (img.src) {
                console.log(`   - Image ${index + 1} src: ${img.src}`);
            } else {
                console.warn(`⚠️ Image ${index + 1} has no src attribute`);
            }
        });

        // Function to scroll the carousel
        function scrollCarousel() {
            console.log(`🔄 Scrolling from image ${currentImageIndex + 1} to next...`);
            
            currentImageIndex = (currentImageIndex + 1) % imageCount;
            const translateValue = -(currentImageIndex * (100 / imageCount));
            
            console.log(`   - New index: ${currentImageIndex + 1}/${imageCount}`);
            console.log(`   - Transform value: translateX(${translateValue}%)`);
            
            carouselTrack.style.transform = `translateX(${translateValue}%)`;
        }

        // Start the slideshow
        console.log("⏰ Starting carousel interval...");
        const intervalId = setInterval(scrollCarousel, scrollInterval);
        
        // Test the first scroll after 2 seconds to see if it works
        setTimeout(() => {
            console.log("🧪 Testing first scroll...");
            scrollCarousel();
        }, 2000);
        
        console.log("✅ Carousel initialized successfully!");
        
    } else {
        console.error("❌ Carousel initialization failed:");
        if (!carouselTrack) {
            console.error("   - .carousel-track element not found");
        }
        if (carouselImages.length === 0) {
            console.error("   - No .carousel-image elements found");
        }
        
        // Let's check what elements do exist
        console.log("🔍 Debugging - checking what carousel elements exist:");
        const allCarouselElements = document.querySelectorAll('[class*="carousel"]');
        console.log("   - Elements with 'carousel' in class:", allCarouselElements);
        
        const imageCarouselSection = document.querySelector('.image-carousel');
        console.log("   - .image-carousel section:", imageCarouselSection);
        
        if (imageCarouselSection) {
            console.log("   - Content of .image-carousel:", imageCarouselSection.innerHTML);
        }
    }

    // Mobile menu toggle functionality
    const menuToggle = document.getElementById('mobile-menu-icon');
    const mobileSidebar = document.getElementById('mobile-sidebar');
    const closeBtn = document.getElementById('close-btn');

    if (menuToggle && mobileSidebar && closeBtn) {
        menuToggle.addEventListener('click', () => {
            mobileSidebar.classList.add('active');
        });

        closeBtn.addEventListener('click', () => {
            mobileSidebar.classList.remove('active');
        });

        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileSidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                mobileSidebar.classList.remove('active');
            }
        });
    }

    // News form functionality (if needed)
    if (newsForm) {
        newsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(newsForm);
            const newsData = {
                headline: formData.get('title'),
                summary: formData.get('content'),
                fullContent: formData.get('content'),
                author: formData.get('author')
            };

            try {
                const response = await fetch('/api/add-news', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(newsData)
                });

                const result = await response.json();

                if (response.ok) {
                    // Show success message
                    if (messageBox) {
                        messageBox.textContent = 'Article added successfully!';
                        messageBox.className = 'message-box success';
                        messageBox.classList.remove('hidden');
                    }
                    
                    // Reset form
                    newsForm.reset();
                    
                    // Hide message after 3 seconds
                    setTimeout(() => {
                        if (messageBox) {
                            messageBox.classList.add('hidden');
                        }
                    }, 3000);

                    // Optionally reload news articles
                    loadNewsArticles();
                } else {
                    throw new Error(result.message || 'Failed to add article');
                }
            } catch (error) {
                console.error('Error adding article:', error);
                if (messageBox) {
                    messageBox.textContent = 'Error adding article. Please try again.';
                    messageBox.className = 'message-box error';
                    messageBox.classList.remove('hidden');
                }
            }
        });
    }

    // Function to load news articles from API
    async function loadNewsArticles() {
        if (!newsArticlesContainer) return;

        try {
            const response = await fetch('/api/news');
            const articles = await response.json();

            if (response.ok && articles.length > 0) {
                // Clear existing content except sample articles
                const sampleArticles = newsArticlesContainer.innerHTML;
                newsArticlesContainer.innerHTML = sampleArticles;

                // Add new articles
                articles.forEach(article => {
                    const articleElement = document.createElement('div');
                    articleElement.className = 'news-card';
                    articleElement.innerHTML = `
                        <h3 class="news-title">${article.headline}</h3>
                        <p class="news-content">${article.summary || article.fullContent}</p>
                        <p class="news-meta">Author: ${article.author || 'Unknown'} | Date: ${new Date(article.date).toLocaleDateString()}</p>
                    `;
                    newsArticlesContainer.appendChild(articleElement);
                });
            }
        } catch (error) {
            console.error('Error loading news articles:', error);
        }
    }

    // Load news articles on page load
    loadNewsArticles();

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Animation on scroll (if you have CSS classes for this)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, observerOptions);

    // Observe elements with animation classes
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });

    console.log("🏁 Script initialization complete!");
});