// MAC Government Contracting Landing Page - Main JavaScript
// Handles form submissions, lead capture, and page interactions

class MACLandingPage {
    constructor() {
        this.init();
    }

    init() {
        this.bindFormEvents();
        this.setupSmoothScrolling();
        this.setupMobileMenu();
        this.setupFormValidation();
        this.setupAnalytics();
        this.setupAnimations();
    }

    bindFormEvents() {
        // Top form
        const topForm = document.getElementById('lead-form');
        if (topForm) {
            topForm.addEventListener('submit', (e) => this.handleFormSubmission(e, 'top'));
        }

        // Bottom form
        const bottomForm = document.getElementById('lead-form-bottom');
        if (bottomForm) {
            bottomForm.addEventListener('submit', (e) => this.handleFormSubmission(e, 'bottom'));
        }
    }

    handleFormSubmission(e, formType) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        // Get form values
        const name = formData.get('name') || form.querySelector('#name, #name-bottom').value;
        const email = formData.get('email') || form.querySelector('#email, #email-bottom').value;
        const phone = formData.get('phone') || form.querySelector('#phone, #phone-bottom').value;

        // Validate form
        if (!this.validateForm(name, email)) {
            return;
        }

        // Show loading state
        this.showFormLoading(form, formType);

        // Simulate form submission (replace with actual submission logic)
        setTimeout(() => {
            this.handleSuccessfulSubmission(form, formType, { name, email, phone });
        }, 1500);
    }

    validateForm(name, email) {
        if (!name || name.trim().length < 2) {
            this.showFormError('Please enter your full name');
            return false;
        }

        if (!email || !this.isValidEmail(email)) {
            this.showFormError('Please enter a valid email address');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showFormError(message) {
        // Remove existing error messages
        const existingErrors = document.querySelectorAll('.form-error');
        existingErrors.forEach(error => error.remove());

        // Create and show new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'form-error text-red-600 text-sm mt-2 text-center bg-red-50 border border-red-200 rounded-lg p-3';
        errorDiv.textContent = message;

        // Find the form and append error
        const forms = document.querySelectorAll('#lead-form, #lead-form-bottom');
        forms.forEach(form => {
            if (form.querySelector('button[type="submit"]')) {
                form.querySelector('button[type="submit"]').parentNode.appendChild(errorDiv.cloneNode(true));
            }
        });

        // Auto-remove error after 5 seconds
        setTimeout(() => {
            const errors = document.querySelectorAll('.form-error');
            errors.forEach(error => error.remove());
        }, 5000);
    }

    showFormLoading(form, formType) {
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        
        submitButton.disabled = true;
        submitButton.innerHTML = `
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
        `;

        // Store original text for restoration
        submitButton.dataset.originalText = originalText;
    }

    hideFormLoading(form) {
        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.disabled = false;
        submitButton.textContent = submitButton.dataset.originalText || 'Download FREE Guide + Reserve Webinar Seat';
    }

    handleSuccessfulSubmission(form, formType, data) {
        // Hide loading state
        this.hideFormLoading(form);

        // Show success message
        this.showSuccessMessage(form, formType);

        // Log lead data (replace with actual CRM integration)
        this.logLeadData(data, formType);

        // Reset form
        form.reset();

        // Track conversion
        this.trackConversion('guide_download', data);
    }

    showSuccessMessage(form, formType) {
        // Remove existing success messages
        const existingSuccess = document.querySelectorAll('.form-success');
        existingSuccess.forEach(success => success.remove());

        // Create success message
        const successDiv = document.createElement('div');
        successDiv.className = 'form-success bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl mt-6 text-center animate-fade-in';
        successDiv.innerHTML = `
            <div class="flex items-center justify-center space-x-3 mb-3">
                <svg class="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                </svg>
                <span class="font-semibold text-lg">Thank you! Your guide is being prepared and webinar access is reserved.</span>
            </div>
            <p class="text-base">Check your email for download instructions and webinar details.</p>
        `;

        // Insert success message after the form
        form.parentNode.insertBefore(successDiv, form.nextSibling);

        // Auto-remove success message after 10 seconds
        setTimeout(() => {
            const success = document.querySelector('.form-success');
            if (success) {
                success.style.opacity = '0';
                success.style.transform = 'translateY(-10px)';
                setTimeout(() => success.remove(), 300);
            }
        }, 10000);
    }

    logLeadData(data, formType) {
        console.log(`Lead captured from ${formType} form:`, {
            name: data.name,
            email: data.email,
            phone: data.phone,
            timestamp: new Date().toISOString(),
            source: 'landing_page',
            form_location: formType
        });

        // In production, send this data to your CRM or email service
        // Example: this.sendToCRM(data);
    }

    trackConversion(event, data) {
        // Track conversion for analytics
        if (typeof gtag !== 'undefined') {
            gtag('event', event, {
                'event_category': 'lead_generation',
                'event_label': 'guide_download',
                'value': 1
            });
        }

        // Facebook Pixel tracking
        if (typeof fbq !== 'undefined') {
            fbq('track', 'Lead', {
                content_name: 'Government Contracting Guide',
                content_category: 'Government Contracting',
                value: 0,
                currency: 'USD'
            });
        }
    }

    setupSmoothScrolling() {
        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    const headerHeight = document.querySelector('header').offsetHeight;
                    const targetPosition = target.offsetTop - headerHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    setupMobileMenu() {
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');
        
        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                mobileMenu.classList.toggle('hidden');
                
                // Update button icon
                const icon = mobileMenuBtn.querySelector('svg');
                if (mobileMenu.classList.contains('hidden')) {
                    icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>';
                } else {
                    icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>';
                }
            });

            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                    mobileMenu.classList.add('hidden');
                    const icon = mobileMenuBtn.querySelector('svg');
                    icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>';
                }
            });

            // Close menu when clicking on menu items
            mobileMenu.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    mobileMenu.classList.add('hidden');
                    const icon = mobileMenuBtn.querySelector('svg');
                    icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>';
                });
            });
        }
    }

    setupFormValidation() {
        // Real-time form validation
        const inputs = document.querySelectorAll('input[required], input[type="email"]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });

            input.addEventListener('input', () => {
                this.clearFieldError(input);
            });
        });
    }

    validateField(input) {
        const value = input.value.trim();
        let isValid = true;
        let errorMessage = '';

        if (input.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        } else if (input.type === 'email' && value && !this.isValidEmail(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address';
        }

        if (!isValid) {
            this.showFieldError(input, errorMessage);
        } else {
            this.clearFieldError(input);
        }

        return isValid;
    }

    showFieldError(input, message) {
        this.clearFieldError(input);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error text-red-600 text-xs mt-2 bg-red-50 border border-red-200 rounded-lg p-2';
        errorDiv.textContent = message;
        
        input.parentNode.appendChild(errorDiv);
        input.classList.add('border-red-500');
    }

    clearFieldError(input) {
        const errorDiv = input.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
        input.classList.remove('border-red-500');
    }

    setupAnimations() {
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-slide-up');
                }
            });
        }, observerOptions);

        // Observe elements for animation
        document.querySelectorAll('.mistake-card, .feature-icon, .card-hover').forEach(el => {
            observer.observe(el);
        });
    }

    setupAnalytics() {
        // Track page views
        this.trackPageView();

        // Track scroll depth
        this.trackScrollDepth();

        // Track time on page
        this.trackTimeOnPage();
    }

    trackPageView() {
        if (typeof gtag !== 'undefined') {
            gtag('config', 'GA_MEASUREMENT_ID', {
                'page_title': 'MAC Government Contracting - Top 3 Mistakes Guide',
                'page_location': window.location.href
            });
        }
    }

    trackScrollDepth() {
        let maxScroll = 0;
        const scrollThresholds = [25, 50, 75, 90];

        window.addEventListener('scroll', () => {
            const scrollPercent = Math.round((window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100);
            
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                
                scrollThresholds.forEach(threshold => {
                    if (scrollPercent >= threshold && maxScroll < threshold + 10) {
                        this.trackScrollEvent(threshold);
                    }
                });
            }
        });
    }

    trackScrollEvent(percent) {
        if (typeof gtag !== 'undefined') {
            gtag('event', 'scroll', {
                'event_category': 'engagement',
                'event_label': `scroll_depth_${percent}%`,
                'value': percent
            });
        }
    }

    trackTimeOnPage() {
        const startTime = Date.now();
        
        window.addEventListener('beforeunload', () => {
            const timeOnPage = Math.round((Date.now() - startTime) / 1000);
            
            if (typeof gtag !== 'undefined') {
                gtag('event', 'timing_complete', {
                    'name': 'time_on_page',
                    'value': timeOnPage
                });
            }
        });
    }

    // Utility method for sending data to CRM (example)
    sendToCRM(data) {
        // Example implementation for various CRM services
        const crmData = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                lead: data,
                source: 'mac_landing_page',
                timestamp: new Date().toISOString()
            })
        };

        // Replace with your actual CRM endpoint
        // fetch('/api/leads', crmData)
        //     .then(response => response.json())
        //     .then(data => console.log('Lead sent to CRM:', data))
        //     .catch(error => console.error('Error sending lead to CRM:', error));
    }
}

// Initialize the landing page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MACLandingPage();
});

// Add some additional utility functions
window.MACUtils = {
    // Copy text to clipboard
    copyToClipboard: function(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Copied to clipboard!');
            });
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('Copied to clipboard!');
        }
    },

    // Show toast notification
    showToast: function(message, duration = 3000) {
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 right-4 bg-navy text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300 translate-x-full';
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        // Animate in
        setTimeout(() => {
            toast.classList.remove('translate-x-full');
        }, 100);
        
        // Animate out and remove
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, duration);
    },

    // Smooth scroll to element
    scrollToElement: function(selector, offset = 0) {
        const element = document.querySelector(selector);
        if (element) {
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }
};
