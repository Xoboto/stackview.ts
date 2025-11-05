import { StackView } from '../src/stackview.js';

// Example 3: Lifecycle Methods
void StackView; // Ensure StackView is loaded

const stackView3 = document.getElementById('example3') as StackView;
const startButton3 = document.getElementById('startExample3') as HTMLButtonElement;
const logsContainer = document.getElementById('lifecycleLogs') as HTMLDivElement;

function addLog(message: string, type: 'showing' | 'hiding' | 'hidden') {
  const time = new Date().toLocaleTimeString();
  const logEntry = document.createElement('div');
  logEntry.className = 'log-entry';
  logEntry.innerHTML = `
    <span class="log-time">${time}</span>
    <span class="log-${type}">${message}</span>
  `;
  logsContainer.appendChild(logEntry);
  logsContainer.scrollTop = logsContainer.scrollHeight;
}

class LifecycleView extends HTMLElement {
  private viewName: string;
  private showNextButton: boolean;

  constructor(viewName: string, showNextButton: boolean = false) {
    super();
    this.viewName = viewName;
    this.showNextButton = showNextButton;
    this.className = 'view-content';
    this.render();
  }

  private render() : void {
    this.innerHTML = `
      <h3>${this.viewName}</h3>
      <p>This view demonstrates lifecycle methods.</p>
      <div class="card">
        <h4>Lifecycle Hooks:</h4>
        <p><strong>stackViewShowing:</strong> Called before view is shown</p>
        <p><strong>stackViewHiding:</strong> Called before view is hidden</p>
        <p><strong>stackViewHidden:</strong> Called after view is hidden</p>
      </div>
      ${this.showNextButton ? '<button class="next-btn success">Go to Next View</button>' : ''}
    `;

    if (this.showNextButton) {
      const nextBtn = this.querySelector('.next-btn') as HTMLButtonElement;
      nextBtn.addEventListener('click', () => {
        const nextView = new LifecycleView('View B', false);
        stackView3.begin(nextView);
      });
    }
  }

  async stackViewShowing(stackView: StackView): Promise<void> {
    addLog(`${this.viewName}: stackViewShowing - View is about to be shown`, 'showing');
    // Simulate async operation (e.g., loading data)
    await new Promise(resolve => setTimeout(resolve, 300));
    addLog(`${this.viewName}: Data loaded, ready to show`, 'showing');
  }

  async stackViewHiding(stackView: StackView): Promise<void> {
    addLog(`${this.viewName}: stackViewHiding - View is about to be hidden`, 'hiding');
    // Simulate cleanup or validation
    await new Promise(resolve => setTimeout(resolve, 200));
  }

  async stackViewHidden(stackView: StackView): Promise<void> {
    addLog(`${this.viewName}: stackViewHidden - View has been hidden`, 'hidden');
  }
}

// Define the custom element
customElements.define('lifecycle-view', LifecycleView);

startButton3.addEventListener('click', () => {
  logsContainer.innerHTML = '';
  const firstView = new LifecycleView('View A', true);
  stackView3.begin(firstView);
});
