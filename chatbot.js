// MAC Government Contracting Chatbot
// This chatbot helps answer common FAQs, qualify leads, and direct prospects towards consultation

class MACChatbot {
    constructor() {
        this.conversationState = 'start';
        this.qualificationAnswers = {};
        this.currentQuestionIndex = 0;
        this.isOpen = false;
        this.init();
    }

    init() {
        this.setupToggleButton();
        this.bindEvents();
        this.startConversation();
    }

    setupToggleButton() {
        const toggleBtn = document.getElementById('chatbot-toggle-btn');
        const chatbot = document.getElementById('chatbot-container');
        const container = document.getElementById('chatbot');

        if (!toggleBtn || !chatbot || !container) {
            console.error('Chatbot elements not found');
            return;
        }

        toggleBtn.addEventListener('click', () => {
            if (this.isOpen) {
                this.closeChatbot();
            } else {
                this.openChatbot();
            }
        });

        // Close button in chatbot header
        const closeBtn = document.getElementById('chatbot-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeChatbot();
            });
        }

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!container.contains(e.target) && !toggleBtn.contains(e.target) && this.isOpen) {
                this.closeChatbot();
            }
        });
    }

    openChatbot() {
        const container = document.getElementById('chatbot-container');
        const toggleBtn = document.getElementById('chatbot-toggle-btn');
        const chatbot = document.getElementById('chatbot');
        
        if (!container || !toggleBtn || !chatbot) return;
        
        container.classList.remove('hidden');
        setTimeout(() => {
            chatbot.classList.add('show');
        }, 10);
        toggleBtn.style.display = 'none';
        
        this.isOpen = true;
        
        // Start conversation if it's the first time
        if (this.conversationState === 'start') {
            this.startConversation();
        }
    }

    closeChatbot() {
        const container = document.getElementById('chatbot-container');
        const toggleBtn = document.getElementById('chatbot-toggle-btn');
        const chatbot = document.getElementById('chatbot');
        
        if (!container || !toggleBtn || !chatbot) return;
        
        chatbot.classList.remove('show');
        setTimeout(() => {
            container.classList.add('hidden');
            toggleBtn.style.display = 'flex';
        }, 300);
        
        this.isOpen = false;
    }

    bindEvents() {
        const sendButton = document.getElementById('send-button');
        const userInput = document.getElementById('user-input');
        const submitContact = document.getElementById('submit-contact');

        if (sendButton) {
            sendButton.addEventListener('click', () => this.handleUserInput());
        }

        if (userInput) {
            userInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.handleUserInput();
                }
            });
        }

        if (submitContact) {
            submitContact.addEventListener('click', () => this.submitContactDetails());
        }
    }

    startConversation() {
        this.conversationState = 'start';
        this.qualificationAnswers = {};
        this.currentQuestionIndex = 0;
        this.clearChat();
        
        // Add welcome message with typing indicator
        this.showTypingIndicator();
        setTimeout(() => {
            this.hideTypingIndicator();
            this.addMessage("Hi there! I'm MAC's AI assistant. How can I help you today?", 'bot');
            this.showQuickReplies([
                "I have a question about government contracting.",
                "I'm interested in a consultation with MAC.",
                "Tell me more about the free ebook/webinar."
            ]);
        }, 1500);
    }

    showTypingIndicator() {
        const messages = document.getElementById('chat-messages');
        if (!messages) return;

        const indicator = document.createElement('div');
        indicator.className = 'typing-indicator';
        indicator.id = 'typing-indicator';
        indicator.innerHTML = `
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        `;
        messages.appendChild(indicator);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    clearChat() {
        const messages = document.getElementById('chat-messages');
        if (messages) {
            messages.innerHTML = '';
        }
    }

    addMessage(text, sender) {
        const messages = document.getElementById('chat-messages');
        if (!messages) return;

        const messageElement = document.createElement('div');
        messageElement.classList.add('message', sender);
        messageElement.textContent = text;
        messages.appendChild(messageElement);
        
        this.scrollToBottom();
    }

    scrollToBottom() {
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    showQuickReplies(options) {
        const container = document.getElementById('quick-reply-buttons');
        const userInput = document.getElementById('user-input');
        const sendButton = document.getElementById('send-button');
        
        if (!container) return;
        
        container.innerHTML = '';
        
        if (userInput) userInput.classList.add('hidden');
        if (sendButton) sendButton.classList.add('hidden');

        options.forEach(option => {
            const button = document.createElement('button');
            button.classList.add('quick-reply-button');
            button.textContent = option;
            button.onclick = () => this.handleUserInput(option, true);
            container.appendChild(button);
        });
        
        container.classList.remove('hidden');
    }

    hideQuickReplies() {
        const container = document.getElementById('quick-reply-buttons');
        const userInput = document.getElementById('user-input');
        const sendButton = document.getElementById('send-button');
        
        if (container) container.innerHTML = '';
        if (container) container.classList.add('hidden');
        if (userInput) userInput.classList.remove('hidden');
        if (sendButton) sendButton.classList.remove('hidden');
    }

    handleUserInput(message = null, isQuickReply = false) {
        const userInput = document.getElementById('user-input');
        
        if (!isQuickReply && userInput && userInput.value.trim() === '') return;

        const userText = isQuickReply ? message : (userInput ? userInput.value.trim() : '');
        this.addMessage(userText, 'user');
        
        if (!isQuickReply && userInput) {
            userInput.value = '';
        }

        // Show typing indicator
        this.showTypingIndicator();
        
        setTimeout(() => {
            this.hideTypingIndicator();
            this.processUserInput(userText);
        }, 1000);
    }

    processUserInput(userText) {
        switch (this.conversationState) {
            case 'start':
                this.handleStartState(userText);
                break;
            case 'faq_menu':
                this.handleFAQMenu(userText);
                break;
            case 'faq_free_text':
                this.handleFAQFreeText(userText);
                break;
            case 'faq_free_text_followup':
                this.handleFAQFollowup(userText);
                break;
            case 'qualify':
                this.handleQualification(userText);
                break;
        }
    }

    handleStartState(userText) {
        if (userText.toLowerCase().includes("question") || userText.toLowerCase().includes("faq")) {
            this.conversationState = 'faq_menu';
            const faqOptions = Object.keys(this.faqs);
            this.addMessage("Great! Here are some common questions I can answer:", 'bot');
            this.showQuickReplies(faqOptions.concat(["Something else (type below)", "Back to main menu"]));
            const userInput = document.getElementById('user-input');
            const sendButton = document.getElementById('send-button');
            if (userInput) userInput.classList.remove('hidden');
            if (sendButton) sendButton.classList.remove('hidden');
        } else if (userText.toLowerCase().includes("consultation") || userText.toLowerCase().includes("talk to mac")) {
            this.conversationState = 'qualify';
            this.currentQuestionIndex = 0;
            this.addMessage(this.qualificationQuestions[this.currentQuestionIndex].question, 'bot');
            this.showQuickReplies(this.qualificationQuestions[this.currentQuestionIndex].options);
        } else if (userText.toLowerCase().includes("ebook") || userText.toLowerCase().includes("webinar") || userText.toLowerCase().includes("free guide")) {
            this.addMessage("The free ebook 'Avoid the Top 3 Costly Government Contracting Mistakes' comes with a FREE seat to our exclusive webinar 'Mastering Government Submissions: Insider Secrets to Avoid Disqualification & Win More Contracts' (a $1500 value!). Simply fill out the form on the landing page to get both.", 'bot');
            this.showQuickReplies([
                "I have a question about government contracting.",
                "I'm interested in a consultation with MAC."
            ]);
        } else {
            this.addMessage("I'm sorry, I didn't quite understand that. Please choose one of the options below or type 'question' or 'consultation'.", 'bot');
            this.showQuickReplies([
                "I have a question about government contracting.",
                "I'm interested in a consultation with MAC.",
                "Tell me more about the free ebook/webinar."
            ]);
        }
    }

    handleFAQMenu(userText) {
        if (this.faqs[userText]) {
            this.addMessage(this.faqs[userText], 'bot');
            this.addMessage("Is there anything else I can help you with?", 'bot');
            this.showQuickReplies(Object.keys(this.faqs).concat(["Something else (type below)", "Back to main menu"]));
            const userInput = document.getElementById('user-input');
            const sendButton = document.getElementById('send-button');
            if (userInput) userInput.classList.remove('hidden');
            if (sendButton) sendButton.classList.remove('hidden');
        } else if (userText.toLowerCase().includes("something else")) {
            this.hideQuickReplies();
            this.addMessage("Please type your question, and I'll do my best to answer.", 'bot');
            this.conversationState = 'faq_free_text';
        } else if (userText.toLowerCase().includes("back to main menu")) {
            this.addMessage("No problem! How can I help you now?", 'bot');
            this.conversationState = 'start';
            this.showQuickReplies([
                "I have a question about government contracting.",
                "I'm interested in a consultation with MAC.",
                "Tell me more about the free ebook/webinar."
            ]);
        } else {
            this.addMessage("I can answer questions about SAM.gov, FAR, contract types, proposal writing, pricing, and compliance. Please choose from the options or type 'something else'.", 'bot');
            this.showQuickReplies(Object.keys(this.faqs).concat(["Something else (type below)", "Back to main menu"]));
            const userInput = document.getElementById('user-input');
            const sendButton = document.getElementById('send-button');
            if (userInput) userInput.classList.remove('hidden');
            if (sendButton) sendButton.classList.remove('hidden');
        }
    }

    handleFAQFreeText(userText) {
        this.addMessage("Thanks for your question. While I can answer common FAQs, for detailed or specific inquiries, it's best to consult directly with MAC. Would you like to request a consultation?", 'bot');
        this.showQuickReplies(["Yes, request consultation", "No, back to main menu"]);
        this.conversationState = 'faq_free_text_followup';
    }

    handleFAQFollowup(userText) {
        if (userText.toLowerCase().includes("yes")) {
            this.conversationState = 'qualify';
            this.currentQuestionIndex = 0;
            this.addMessage(this.qualificationQuestions[this.currentQuestionIndex].question, 'bot');
            this.showQuickReplies(this.qualificationQuestions[this.currentQuestionIndex].options);
        } else if (userText.toLowerCase().includes("no")) {
            this.addMessage("No problem! How can I help you now?", 'bot');
            this.conversationState = 'start';
            this.showQuickReplies([
                "I have a question about government contracting.",
                "I'm interested in a consultation with MAC.",
                "Tell me more about the free ebook/webinar."
            ]);
        } else {
            this.addMessage("Please choose 'Yes, request consultation' or 'No, back to main menu'.", 'bot');
            this.showQuickReplies(["Yes, request consultation", "No, back to main menu"]);
        }
    }

    handleQualification(userText) {
        this.qualificationAnswers[this.qualificationQuestions[this.currentQuestionIndex].id] = userText;
        this.currentQuestionIndex++;

        if (this.currentQuestionIndex < this.qualificationQuestions.length) {
            this.addMessage(this.qualificationQuestions[this.currentQuestionIndex].question, 'bot');
            this.showQuickReplies(this.qualificationQuestions[this.currentQuestionIndex].options);
        } else {
            this.hideQuickReplies();
            this.evaluateQualification();
        }
    }

    evaluateQualification() {
        const revenue = this.qualificationAnswers.revenue;
        const active = this.qualificationAnswers.active;

        if (revenue === "Under $1M" && active === "No, just exploring/starting out") {
            this.addMessage("Based on your answers, our free ebook and webinar are likely the best starting point for you to build foundational knowledge. They are packed with valuable insights from MAC's 30 years of experience. Please fill out the form on the landing page to access them!", 'bot');
            this.addMessage("Would you like to ask another question or go back to the main menu?", 'bot');
            this.showQuickReplies([
                "I have a question about government contracting.",
                "Back to main menu"
            ]);
            this.conversationState = 'start';
        } else {
            this.addMessage("Great! Based on your needs, a consultation with MAC would be highly beneficial. MAC provides tailored, insider guidance for businesses like yours.", 'bot');
            this.addMessage("Please provide your contact details below so we can schedule a call.", 'bot');
            const inputArea = document.getElementById('input-area');
            const contactForm = document.getElementById('contact-form');
            if (inputArea) inputArea.classList.add('hidden');
            if (contactForm) contactForm.classList.remove('hidden');
            this.conversationState = 'await_contact_details';
        }
    }

    submitContactDetails() {
        const name = document.getElementById('contact-name')?.value;
        const email = document.getElementById('contact-email')?.value;
        const phone = document.getElementById('contact-phone')?.value;
        const message = document.getElementById('contact-message')?.value;

        if (!name || !email) {
            alert('Please provide your name and email.');
            return;
        }

        // In a real application, you would send this data to your server/CRM
        console.log("Consultation Request Submitted:");
        console.log("Name:", name);
        console.log("Email:", email);
        console.log("Phone:", phone);
        console.log("Needs:", message);
        console.log("Qualification Answers:", this.qualificationAnswers);

        this.addMessage("Thank you for your request! MAC's team will review your information and get in touch with you shortly.", 'bot');
        const contactForm = document.getElementById('contact-form');
        const inputArea = document.getElementById('input-area');
        if (contactForm) contactForm.classList.add('hidden');
        if (inputArea) inputArea.classList.remove('hidden');
        
        const userInput = document.getElementById('user-input');
        const sendButton = document.getElementById('send-button');
        if (userInput) userInput.classList.add('hidden');
        if (sendButton) sendButton.classList.add('hidden');
        
        this.showQuickReplies(["Start a new conversation"]);
        this.conversationState = 'start_new_conversation';
    }

    // FAQ data
    get faqs() {
        return {
            "What is SAM.gov?": "SAM.gov (System for Award Management) is the primary government system for entities to register to do business with the U.S. government, find contract opportunities, and more.",
            "What is the FAR?": "The Federal Acquisition Regulation (FAR) is the primary regulation for use by all executive agencies in their acquisition of supplies and services with appropriated funds. It's the rulebook for government contracting.",
            "What types of contracts does MAC specialize in?": "MAC specializes in navigating complex government contract types, particularly Firm-Fixed Price (F-F-P), Cost-Reimbursement, Time & Materials (T&M), and Labor Hour (LH) contracts, ensuring you understand the risks and requirements.",
            "How can MAC help with proposal writing?": "MAC provides insider insights on technical proposal writing, helping you avoid common pitfalls like generic submissions and ensuring your proposal directly addresses agency needs.",
            "How can MAC help with pricing?": "MAC offers expert guidance on precise cost proposal documentation, understanding contract types, and avoiding common pricing errors that lead to disqualification or reduced profits.",
            "What about compliance?": "MAC helps you navigate the 'small print' of compliance matrices, Section L, and Section M, ensuring your submissions are fully compliant and avoid outright rejection. We also advise on managing scope in personal services contracts."
        };
    }

    // Qualification questions
    get qualificationQuestions() {
        return [
            {
                id: 'goal',
                question: "To help me understand if a consultation with MAC is the right fit, could you tell me your primary goal with government contracting?",
                options: ["Win my first contract", "Improve proposal success", "Ensure compliance", "Manage current contracts", "Other (type below)"]
            },
            {
                id: 'revenue',
                question: "What is the approximate annual revenue of your business?",
                options: ["Under $1M", "$1M - $5M", "$5M - $25M", "Over $25M"]
            },
            {
                id: 'active',
                question: "Are you currently bidding on or actively managing government contracts?",
                options: ["Yes, actively bidding/managing", "No, just exploring/starting out"]
            },
            {
                id: 'area',
                question: "What specific area of government contracting are you seeking assistance with?",
                options: ["Proposal Writing (Technical)", "Cost/Price Proposals", "Contract Compliance", "Negotiation/Strategy", "Post-Award Management", "Other (type below)"]
            }
        ];
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MACChatbot();
});
