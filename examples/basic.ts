import { StackView } from '../src/stackview.js';

// Example 1: Basic Navigation
// Reference StackView to ensure it's loaded and custom element is registered
void StackView;

const stackView1 = document.getElementById('example1') as StackView;
const startButton1 = document.getElementById('startExample1') as HTMLButtonElement;

function createBasicView(title: string, description: string, showNext: boolean = false): HTMLElement {
  const view = document.createElement('div');
  view.className = 'view-content';
  view.innerHTML = `
    <h3>${title}</h3>
    <p>${description}</p>
    <div class="view-actions">
      ${showNext ? '<button class="next-btn">Next View</button>' : ''}
    </div>
  `;

  if (showNext) {
    const nextBtn = view.querySelector('.next-btn') as HTMLButtonElement;
    nextBtn.addEventListener('click', () => {
      const nextView = createBasicView(
        'Second View',
        'This is the second view. You can go back using the button in the top-right corner.',
        false
      );
      stackView1.begin(nextView);
    });
  }

  return view;
}

startButton1.addEventListener('click', async () => {
  const firstView = createBasicView(
    'First View',
    'Welcome to StackView! Click "Next View" to navigate to the next screen.',
    true
  );
  await stackView1.begin(firstView);
  stackView1.clearHistory();
});
