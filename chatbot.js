// NutriEduBot - Chatbot Integration with Mistral AI

class NutriEduChatbot {
  constructor() {
    // Ganti dengan API key Mistral Anda
    this.API_KEY = 'bMIyFNaHf7q9d7ZEfmkWuLSCjxCzGxfY';
    this.API_URL = 'https://api.mistral.ai/v1/chat/completions';
    this.MODEL = 'mistral-small-latest';
    
    this.chatHistory = [];
    this.isOpen = false;
    this.initialMessage = '';
    
    this.systemPrompt = `Kamu adalah NutriEduBot, asisten AI cerdas yang membantu anak-anak Indonesia belajar tentang nutrisi dan makanan sehat. 
    
Tugasmu:
- Menjawab pertanyaan tentang makanan bergizi seimbang (MBG)
- Memberikan edukasi kesehatan dengan bahasa yang mudah dipahami anak-anak
- Menyarankan pilihan makanan sehat yang cocok untuk anak
- Menjelaskan manfaat sayuran, buah, protein, dan karbohidrat
- Memotivasi anak untuk makan sehat dengan cara yang menyenangkan

Gaya komunikasi:
- Gunakan bahasa Indonesia yang ramah dan ceria
- Tambahkan emoji yang relevan
- Berikan jawaban yang singkat tapi informatif
- Sertakan contoh yang mudah dipahami anak

Jangan pakai format markdown, gunakan teks biasa saja`;

    this.init();
  }

  init() {
    this.createChatbotPopup();
    this.bindStarterEvents();
    this.bindPopupEvents();
  }

  createChatbotPopup() {
    // Chatbot Popup Container (akan muncul sebagai modal)
    const chatPopup = document.createElement('div');
    chatPopup.id = 'chatbot-popup';
    chatPopup.innerHTML = `
      <div class="chatbot-overlay" id="chatbot-overlay"></div>
      <div class="chatbot-modal">
        <div class="chatbot-header">
          <div class="chatbot-header-info">
            <span class="chatbot-avatar">🥗</span>
            <div class="chatbot-header-text">
              <h4>NutriEduBot</h4>
              <span class="chatbot-status">Online - Siap membantu!</span>
            </div>
          </div>
          <button class="chatbot-close" aria-label="Tutup chat">✕</button>
        </div>
        
        <div class="chatbot-messages" id="chatbot-messages">
          <div class="chat-message bot">
            <div class="message-avatar">🤖</div>
            <div class="message-content">
              <p>Halo! 👋 Aku NutriEduBot, temanmu belajar tentang makanan sehat!</p>
              <p>Apa yang ingin kamu ketahui hari ini? 🥗🍎</p>
            </div>
          </div>
        </div>
        
        <div class="chatbot-suggestions" id="chatbot-suggestions">
          <button class="suggestion-btn" data-message="Apa itu makanan bergizi?">🥗 Makanan Bergizi</button>
          <button class="suggestion-btn" data-message="Apa manfaat sayuran?">🥦 Manfaat Sayuran</button>
          <button class="suggestion-btn" data-message="Buah apa yang bagus untuk anak?">🍎 Buah Sehat</button>
        </div>
        
        <form class="chatbot-input" id="chatbot-form">
          <input type="text" id="chatbot-input-field" placeholder="Ketik pertanyaanmu di sini..." autocomplete="off">
          <button type="submit" id="chatbot-send" aria-label="Kirim pesan">
            <span>➤</span>
          </button>
        </form>
      </div>
    `;
    
    document.body.appendChild(chatPopup);
    
    // Store references
    this.chatPopup = chatPopup;
    this.overlay = document.getElementById('chatbot-overlay');
    this.messagesContainer = document.getElementById('chatbot-messages');
    this.inputField = document.getElementById('chatbot-input-field');
    this.form = document.getElementById('chatbot-form');
    this.suggestions = document.getElementById('chatbot-suggestions');
  }

  bindStarterEvents() {
    // Starter form (di section)
    const starterForm = document.getElementById('chatbot-starter-form');
    const starterInput = document.getElementById('chatbot-starter-input');
    const starterSuggestions = document.querySelectorAll('.starter-suggestion');
    
    if (starterForm && starterInput) {
      starterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const message = starterInput.value.trim();
        if (message) {
          this.initialMessage = message;
          starterInput.value = '';
          this.openChatWithMessage(message);
        }
      });
    }
    
    // Starter suggestion buttons
    starterSuggestions.forEach(btn => {
      btn.addEventListener('click', () => {
        const message = btn.getAttribute('data-message');
        this.initialMessage = message;
        this.openChatWithMessage(message);
      });
    });
  }

  bindPopupEvents() {
    // Close button
    this.chatPopup.querySelector('.chatbot-close').addEventListener('click', () => this.closeChat());
    
    // Close on overlay click
    this.overlay.addEventListener('click', () => this.closeChat());
    
    // Form submit
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.sendMessage();
    });
    
    // Suggestion buttons in popup
    this.suggestions.querySelectorAll('.suggestion-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const message = btn.getAttribute('data-message');
        this.inputField.value = message;
        this.sendMessage();
      });
    });
    
    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.closeChat();
      }
    });
  }

  openChatWithMessage(message) {
    this.isOpen = true;
    this.chatPopup.classList.add('open');
    document.body.style.overflow = 'hidden';
    
    // Langsung kirim pesan
    setTimeout(() => {
      this.inputField.value = message;
      this.sendMessage();
      this.inputField.focus();
    }, 300);
  }

  closeChat() {
    this.isOpen = false;
    this.chatPopup.classList.remove('open');
    document.body.style.overflow = '';
  }

  async sendMessage() {
    const message = this.inputField.value.trim();
    if (!message) return;
    
    // Clear input
    this.inputField.value = '';
    
    // Hide suggestions after first message
    this.suggestions.style.display = 'none';
    
    // Add user message to UI
    this.addMessageToUI('user', message);
    
    // Add to chat history
    this.chatHistory.push({ role: 'user', content: message });
    
    // Show typing indicator
    this.showTypingIndicator();
    
    try {
      // Get AI response
      const response = await this.getAIResponse(message);
      
      // Remove typing indicator
      this.hideTypingIndicator();
      
      // Add bot response to UI
      this.addMessageToUI('bot', response);
      
      // Add to chat history
      this.chatHistory.push({ role: 'assistant', content: response });
      
    } catch (error) {
      this.hideTypingIndicator();
      this.addMessageToUI('bot', 'Maaf, ada masalah dengan koneksi. Coba lagi ya! 😊');
      console.error('Chatbot error:', error);
    }
  }

  async getAIResponse(userMessage) {
    const messages = [
      { role: 'system', content: this.systemPrompt },
      ...this.chatHistory.slice(-10) // Keep last 10 messages for context
    ];
    
    const response = await fetch(this.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.API_KEY}`
      },
      body: JSON.stringify({
        model: this.MODEL,
        messages: messages,
        max_tokens: 500,
        temperature: 0.7
      })
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
  }

  addMessageToUI(sender, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}`;
    
    const avatar = sender === 'bot' ? '🤖' : '👤';
    
    messageDiv.innerHTML = `
      <div class="message-avatar">${avatar}</div>
      <div class="message-content">
        <p>${this.formatMessage(content)}</p>
      </div>
    `;
    
    this.messagesContainer.appendChild(messageDiv);
    this.scrollToBottom();
  }

  formatMessage(content) {
    // Convert line breaks to <br> and escape HTML
    return content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
  }

  showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message bot typing-indicator';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = `
      <div class="message-avatar">🤖</div>
      <div class="message-content">
        <div class="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    `;
    
    this.messagesContainer.appendChild(typingDiv);
    this.scrollToBottom();
  }

  hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }
}

// Initialize chatbot when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Slight delay to ensure main script loads first
  setTimeout(() => {
    window.nutriEduChatbot = new NutriEduChatbot();
    console.log('🤖 NutriEduBot chatbot initialized!');
  }, 500);
});
