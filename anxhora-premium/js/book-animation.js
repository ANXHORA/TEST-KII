// ========================================
// ANXHORA Premium - 3D Book Animation
// Created by ANSHPREET SINGH
// ========================================

class BookAnimation {
    constructor() {
        this.book = document.getElementById('story-book');
        this.pages = document.querySelectorAll('.page');
        this.progressBar = document.getElementById('page-progress');
        this.currentPage = 0;
        this.totalPages = this.pages.length;
        this.isAnimating = false;
        
        this.init();
    }
    
    init() {
        // Setup initial page states
        this.pages.forEach((page, index) => {
            page.style.zIndex = this.totalPages - index;
        });
        
        // Scroll-based page turning
        this.setupScrollTrigger();
        
        // Click to turn pages
        this.setupClickHandlers();
    }
    
    setupScrollTrigger() {
        if (typeof ScrollTrigger === 'undefined') return;
        
        gsap.registerPlugin(ScrollTrigger);
        
        // Create scroll trigger for book animation
        ScrollTrigger.create({
            trigger: '#home',
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
            onUpdate: (self) => {
                const progress = self.progress;
                this.updateProgressBar(progress);
                this.turnPagesBasedOnScroll(progress);
            }
        });
    }
    
    updateProgressBar(scrollProgress) {
        if (this.progressBar) {
            const progress = Math.min(scrollProgress * 100, 100);
            this.progressBar.style.width = `${progress}%`;
        }
    }
    
    turnPagesBasedOnScroll(progress) {
        const pageThreshold = 1 / this.totalPages;
        const targetPage = Math.floor(progress / pageThreshold);
        
        if (targetPage !== this.currentPage && !this.isAnimating) {
            this.turnToPage(targetPage);
        }
    }
    
    turnToPage(pageNumber) {
        if (pageNumber < 0 || pageNumber > this.totalPages) return;
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        
        // Turn pages up to the target page
        for (let i = 0; i < pageNumber; i++) {
            if (this.pages[i] && !this.pages[i].classList.contains('flipped')) {
                this.flipPage(this.pages[i], i);
            }
        }
        
        // Unflip pages if going back
        for (let i = pageNumber; i < this.currentPage; i++) {
            if (this.pages[i] && this.pages[i].classList.contains('flipped')) {
                this.unflipPage(this.pages[i], i);
            }
        }
        
        this.currentPage = pageNumber;
        
        setTimeout(() => {
            this.isAnimating = false;
        }, 600);
    }
    
    flipPage(page, index) {
        gsap.to(page, {
            rotateY: -180,
            duration: 0.6,
            ease: 'power2.inOut',
            onComplete: () => {
                page.classList.add('flipped');
            }
        });
    }
    
    unflipPage(page, index) {
        gsap.to(page, {
            rotateY: 0,
            duration: 0.6,
            ease: 'power2.inOut',
            onComplete: () => {
                page.classList.remove('flipped');
            }
        });
    }
    
    setupClickHandlers() {
        this.book.addEventListener('click', (e) => {
            if (this.isAnimating) return;
            
            const rect = this.book.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const isLeftSide = clickX < rect.width / 2;
            
            if (isLeftSide && this.currentPage > 0) {
                // Go to previous page
                this.turnToPage(this.currentPage - 1);
            } else if (!isLeftSide && this.currentPage < this.totalPages) {
                // Go to next page
                this.turnToPage(this.currentPage + 1);
            }
        });
    }
    
    // Manual page navigation
    nextPage() {
        if (this.currentPage < this.totalPages) {
            this.turnToPage(this.currentPage + 1);
        }
    }
    
    prevPage() {
        if (this.currentPage > 0) {
            this.turnToPage(this.currentPage - 1);
        }
    }
    
    // Reset book to first page
    reset() {
        this.pages.forEach(page => {
            page.classList.remove('flipped');
            gsap.set(page, { rotateY: 0 });
        });
        this.currentPage = 0;
        this.updateProgressBar(0);
    }
}

// Initialize book animation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.bookAnimation = new BookAnimation();
});

// Add hover effects to book
const book = document.getElementById('story-book');
if (book) {
    book.addEventListener('mouseenter', () => {
        gsap.to(book, {
            rotateY: -25,
            scale: 1.02,
            duration: 0.3,
            ease: 'power2.out'
        });
    });
    
    book.addEventListener('mouseleave', () => {
        gsap.to(book, {
            rotateY: -30,
            scale: 1,
            duration: 0.3,
            ease: 'power2.out'
        });
    });
}

// Add glow effect to pages on hover
document.querySelectorAll('.page').forEach(page => {
    page.addEventListener('mouseenter', () => {
        gsap.to(page, {
            boxShadow: '0 0 30px rgba(255, 215, 0, 0.3)',
            duration: 0.3
        });
    });
    
    page.addEventListener('mouseleave', () => {
        gsap.to(page, {
            boxShadow: 'none',
            duration: 0.3
        });
    });
});

// Keyboard navigation for book
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' && window.bookAnimation) {
        window.bookAnimation.nextPage();
    } else if (e.key === 'ArrowLeft' && window.bookAnimation) {
        window.bookAnimation.prevPage();
    }
});

console.log('%c📖 Book Animation Loaded ', 'background: linear-gradient(135deg, #ffd700, #ff6b35); color: white; font-size: 12px; padding: 5px 10px; border-radius: 3px;');
