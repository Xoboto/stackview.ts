import { StackView } from '../src/stackview.js';

// Example 2: Transition Effects
void StackView; // Ensure StackView is loaded

// Register custom flip transition
StackView.registerTransition('flip', {
  enter: (element) => {
    element.style.transform = 'rotateY(90deg)';
    element.style.opacity = '0';
  },
  exit: (element) => {
    element.style.transform = 'rotateY(-90deg)';
    element.style.opacity = '0';
  },
  cleanup: (element) => {
    element.style.transform = '';
    element.style.opacity = '';
  }
});

const stackView2 = document.getElementById('example2') as StackView;
const fadeBtn = document.getElementById('fadeExample') as HTMLButtonElement;
const slideBtn = document.getElementById('slideExample') as HTMLButtonElement;
const scaleBtn = document.getElementById('scaleExample') as HTMLButtonElement;
const flipBtn = document.getElementById('flipExample') as HTMLButtonElement;

function createTransitionView(effectName: string, description: string, options: string): HTMLElement {
  const view = document.createElement('div');
  view.className = 'view-content';
  view.innerHTML = `
    <h3>${effectName} Transition</h3>
    <p>${description}</p>
    <div class="card">
      <h4>About ${effectName}</h4>
      <p>This transition effect creates a ${effectName.toLowerCase()} animation when views change.</p>
      <p>Duration: ${options}</p>
    </div>
  `;
  return view;
}

fadeBtn.addEventListener('click', () => {
  const view = createTransitionView(
    'Fade',
    'Smooth opacity transition - the default and most subtle effect.',
    'Duration: 400ms with cubic-bezier easing'
  );
  stackView2.begin(view, 'fade', { duration: 400 });
});

slideBtn.addEventListener('click', () => {
  const view = createTransitionView(
    'Slide',
    'Horizontal sliding animation - great for step-by-step navigation.',
    'Duration: 400ms with cubic-bezier easing'
  );
  stackView2.begin(view, 'slide', { duration: 400 });
});

scaleBtn.addEventListener('click', () => {
  const view = createTransitionView(
    'Scale',
    'Zoom in/out effect - perfect for modal-like presentations.',
    'Duration: 350ms with cubic-bezier easing'
  );
  stackView2.begin(view, 'scale', { duration: 350 });
});

flipBtn.addEventListener('click', () => {
  const view = createTransitionView(
    'Flip',
    '3D rotation effect - adds a dynamic, eye-catching animation.',
    'Duration: 600ms with cubic-bezier(0.68, -0.55, 0.27, 1.55) easing'
  );
  //crazy easing effect
  stackView2.begin(view, 'flip', { 
    duration: 600,
    easing: 'cubic-bezier(0.68, -0.55, 0.27, 1.55)'
  });
});
