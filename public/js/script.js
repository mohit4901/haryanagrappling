document.addEventListener('DOMContentLoaded', () => {
    // Initialize variables
    const newsForm = document.getElementById('newsForm');
    const newsArticlesContainer = document.getElementById('newsArticles');
    const messageBox = document.getElementById('messageBox');
    const track = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel img');
  
  
    function moveCarousel() {
        const slideWidth = document.querySelector('.carousel').offsetWidth; // get width dynamically
        index++;
        if (index >= slides.length) {
          index = 0;
        }
        track.style.transform = `translateX(-${index * slideWidth}px)`;
      }
      
      setInterval(moveCarousel, 3000);
      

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
});