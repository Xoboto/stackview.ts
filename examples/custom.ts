import { StackView } from '../src/stackview.js';

// Example 5: Custom Views with Actions
void StackView; // Ensure StackView is loaded

const stackView5 = document.getElementById('example5') as StackView;
const startButton5 = document.getElementById('startExample5') as HTMLButtonElement;

interface FormData {
  title: string;
  description: string;
  priority: string;
}

class CustomFormView extends HTMLElement {
  private formData: FormData;

  constructor() {
    super();
    this.className = 'view-content';
    this.formData = { title: '', description: '', priority: 'medium' };
    this.render();
  }

  private render() : void {
    this.innerHTML = `
      <h3>Create New Task</h3>
      <p>Fill in the form below to create a new task</p>
      <div class="form-group">
        <label>Title:</label>
        <input type="text" id="taskTitle" placeholder="Task title">
      </div>
      <div class="form-group">
        <label>Description:</label>
        <textarea id="taskDesc" rows="3" placeholder="Task description"></textarea>
      </div>
      <div class="form-group">
        <label>Priority:</label>
        <select id="taskPriority" style="padding: 10px; width: 100%; max-width: 400px; border: 1px solid #ddd; border-radius: 5px;">
          <option value="low">Low</option>
          <option value="medium" selected>Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      <div class="view-actions">
        <button class="cancel-btn">Cancel</button>
        <button class="submit-btn success">Create Task</button>
      </div>
    `;

    this.setupEventListeners();
  }

  private setupEventListeners() : void {
    const cancelBtn = this.querySelector('.cancel-btn') as HTMLButtonElement;
    cancelBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to cancel? All data will be lost.')) {
        const parent = this.closest('stack-view') as StackView;
        if (parent.canGoBack()) {
          parent.complete();
        } else {
          parent.clearHistory();
          parent.dispatchEvent(new CustomEvent('close', { bubbles: true }));
        }
      }
    });

    const submitBtn = this.querySelector('.submit-btn') as HTMLButtonElement;
    submitBtn.addEventListener('click', () => {
      const titleInput = this.querySelector('#taskTitle') as HTMLInputElement;
      const descInput = this.querySelector('#taskDesc') as HTMLTextAreaElement;
      const prioritySelect = this.querySelector('#taskPriority') as HTMLSelectElement;

      if (!titleInput.value.trim()) {
        alert('Please enter a task title');
        return;
      }

      this.formData.title = titleInput.value;
      this.formData.description = descInput.value;
      this.formData.priority = prioritySelect.value;

      const confirmView = new TaskConfirmView(this.formData);
      const parent = this.closest('stack-view') as StackView;
      parent.begin(confirmView, 'slide');
    });
  }

  async stackViewShowing(stackView: StackView): Promise<void> {
    console.log('Form view showing - initializing form');
  }

  async stackViewHidden(stackView: StackView): Promise<void> {
    console.log('Form view hidden - cleaning up');
  }
}

class TaskConfirmView extends HTMLElement {
  private taskData: FormData;

  constructor(taskData: FormData) {
    super();
    this.className = 'view-content';
    this.taskData = taskData;
    this.render();
  }

  private render() : void {
    const priorityColor = {
      low: '#2ecc71',
      medium: '#f39c12',
      high: '#e74c3c'
    }[this.taskData.priority];

    this.innerHTML = `
      <h3>Confirm Task Creation</h3>
      <p>Review your task details before creating</p>
      <div class="card">
        <h4>${this.taskData.title}</h4>
        <p>${this.taskData.description || 'No description provided'}</p>
        <p>
          <strong>Priority:</strong> 
          <span style="
            display: inline-block;
            padding: 5px 10px;
            background: ${priorityColor};
            color: white;
            border-radius: 3px;
            font-size: 12px;
            font-weight: bold;
            margin-left: 5px;
          ">
            ${this.taskData.priority.toUpperCase()}
          </span>
        </p>
      </div>
      <div class="view-actions">
        <button class="edit-btn">← Edit</button>
        <button class="confirm-btn success">Confirm & Create</button>
      </div>
    `;

    this.setupEventListeners();
  }

  private setupEventListeners() : void {
    const editBtn = this.querySelector('.edit-btn') as HTMLButtonElement;
    editBtn.addEventListener('click', () => {
      const parent = this.closest('stack-view') as StackView;
      parent.complete();
    });

    const confirmBtn = this.querySelector('.confirm-btn') as HTMLButtonElement;
    confirmBtn.addEventListener('click', () => {
      const successView = new TaskSuccessView(this.taskData);
      const parent = this.closest('stack-view') as StackView;
      parent.begin(successView, 'scale');
    });
  }
}

class TaskSuccessView extends HTMLElement {
  private taskData: FormData;

  constructor(taskData: FormData) {
    super();
    this.className = 'view-content';
    this.taskData = taskData;
    this.render();
  }

  private render() : void {
    this.innerHTML = `
      <h3>✓ Task Created Successfully!</h3>
      <p>Your task has been added to the system</p>
      <div class="card">
        <h4>${this.taskData.title}</h4>
        <p><strong>Status:</strong> Created</p>
        <p><strong>Priority:</strong> ${this.taskData.priority}</p>
        <p><strong>Created:</strong> ${new Date().toLocaleString()}</p>
      </div>
      <div class="view-actions">
        <button class="new-task-btn success">Create Another Task</button>
        <button class="done-btn">Done</button>
      </div>
    `;

    this.setupEventListeners();
  }

  private setupEventListeners() : void {
    const newTaskBtn = this.querySelector('.new-task-btn') as HTMLButtonElement;
    newTaskBtn.addEventListener('click', async () => {
      const parent = this.closest('stack-view') as StackView;
      const formView = new CustomFormView();
      await parent.begin(formView, 'fade');
      parent.clearHistory();
    });

    const doneBtn = this.querySelector('.done-btn') as HTMLButtonElement;
    doneBtn.addEventListener('click', () => {
      const parent = this.closest('stack-view') as StackView;
      parent.clearHistory();
      alert('All tasks saved!');
    });
  }
}

// Define custom elements
customElements.define('custom-form-view', CustomFormView);
customElements.define('task-confirm-view', TaskConfirmView);
customElements.define('task-success-view', TaskSuccessView);

startButton5.addEventListener('click', async () => {
  const formView = new CustomFormView();
  await stackView5.begin(formView);
  stackView5.clearHistory();
});
