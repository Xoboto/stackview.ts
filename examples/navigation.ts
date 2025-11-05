import { StackView } from '../src/stackview.js';

// Example 4: Multi-Step Navigation Flow
void StackView; // Ensure StackView is loaded

const stackView4 = document.getElementById('example4') as StackView;
const startButton4 = document.getElementById('startExample4') as HTMLButtonElement;

interface UserData {
  name: string;
  email: string;
  preferences: string;
}

const userData: UserData = {
  name: '',
  email: '',
  preferences: ''
};

function createStep1(): HTMLElement {
  const view = document.createElement('div');
  view.className = 'view-content';
  view.innerHTML = `
    <div class="step-indicator">
      <div class="step active">1</div>
      <div class="step">2</div>
      <div class="step">3</div>
      <div class="step">4</div>
    </div>
    <h3>Step 1: Personal Information</h3>
    <p>Let's start with your basic information</p>
    <div class="form-group">
      <label>Name:</label>
      <input type="text" id="userName" placeholder="Enter your name" value="${userData.name}">
    </div>
    <div class="form-group">
      <label>Email:</label>
      <input type="email" id="userEmail" placeholder="Enter your email" value="${userData.email}">
    </div>
    <button class="next-btn success">Next →</button>
  `;

  const nextBtn = view.querySelector('.next-btn') as HTMLButtonElement;
  nextBtn.addEventListener('click', () => {
    const nameInput = view.querySelector('#userName') as HTMLInputElement;
    const emailInput = view.querySelector('#userEmail') as HTMLInputElement;
    
    if (!nameInput.value || !emailInput.value) {
      alert('Please fill in all fields');
      return;
    }

    userData.name = nameInput.value;
    userData.email = emailInput.value;
    stackView4.begin(createStep2(), 'slide');
  });

  return view;
}

function createStep2(): HTMLElement {
  const view = document.createElement('div');
  view.className = 'view-content';
  view.innerHTML = `
    <div class="step-indicator">
      <div class="step completed">1</div>
      <div class="step active">2</div>
      <div class="step">3</div>
      <div class="step">4</div>
    </div>
    <h3>Step 2: Preferences</h3>
    <p>Tell us about your preferences</p>
    <div class="form-group">
      <label>What are you interested in?</label>
      <textarea id="userPreferences" rows="4" placeholder="Enter your interests...">${userData.preferences}</textarea>
    </div>
    <div class="view-actions">
      <button class="next-btn success">Next →</button>
    </div>
  `;

  const nextBtn = view.querySelector('.next-btn') as HTMLButtonElement;
  nextBtn.addEventListener('click', () => {
    const prefsInput = view.querySelector('#userPreferences') as HTMLTextAreaElement;
    userData.preferences = prefsInput.value;
    stackView4.begin(createStep3(), 'slide');
  });

  return view;
}

function createStep3(): HTMLElement {
  const view = document.createElement('div');
  view.className = 'view-content';
  view.innerHTML = `
    <div class="step-indicator">
      <div class="step completed">1</div>
      <div class="step completed">2</div>
      <div class="step active">3</div>
      <div class="step">4</div>
    </div>
    <h3>Step 3: Review</h3>
    <p>Please review your information</p>
    <div class="card">
      <h4>Your Information:</h4>
      <p><strong>Name:</strong> ${userData.name}</p>
      <p><strong>Email:</strong> ${userData.email}</p>
      <p><strong>Interests:</strong> ${userData.preferences || 'Not specified'}</p>
    </div>
    <div class="view-actions">
      <button class="back-btn">← Edit</button>
      <button class="next-btn success">Confirm →</button>
    </div>
  `;

  const backBtn = view.querySelector('.back-btn') as HTMLButtonElement;
  backBtn.addEventListener('click', () => {
    stackView4.complete();
  });

  const nextBtn = view.querySelector('.next-btn') as HTMLButtonElement;
  nextBtn.addEventListener('click', () => {
    stackView4.begin(createStep4(), 'scale');
  });

  return view;
}

function createStep4(): HTMLElement {
  const view = document.createElement('div');
  view.className = 'view-content';
  view.innerHTML = `
    <div class="step-indicator">
      <div class="step completed">1</div>
      <div class="step completed">2</div>
      <div class="step completed">3</div>
      <div class="step completed">4</div>
    </div>
    <h3>✓ Complete!</h3>
    <p>Thank you, ${userData.name}! Your information has been saved.</p>
    <div class="card">
      <h4>Summary:</h4>
      <p>We've recorded your preferences and will send updates to ${userData.email}</p>
    </div>
    <button class="success">Start Over</button>
  `;

  const startOverBtn = view.querySelector('button') as HTMLButtonElement;
  startOverBtn.addEventListener('click', async () => {
    // Clear history and start over
    userData.name = '';
    userData.email = '';
    userData.preferences = '';
    await stackView4.begin(createStep1(), 'fade');
    stackView4.clearHistory();
  });

  return view;
}

startButton4.addEventListener('click', async () => {
  await stackView4.begin(createStep1());
  stackView4.clearHistory();
});
