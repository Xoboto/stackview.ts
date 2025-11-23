/**
 * Stack View System
 * Manages DOM history with smooth transitions and view chaining
 * Pure JavaScript implementation without external dependencies
 */

export interface ViewTransition {
	duration?: number;
	easing?: string;
}

export interface TransitionEffect {
	enter: (element: HTMLElement) => void;
	exit: (element: HTMLElement) => void;
	cleanup: (element: HTMLElement) => void;
}

export interface ViewHistoryItem {
	element: HTMLElement;
	timestamp: number;
	id: string;
	effectKey: string;
	transition?: Partial<ViewTransition>;
}

export class StackView extends HTMLElement {
	private viewHistory: ViewHistoryItem[] = [];
	private currentView: HTMLElement | null = null;
	private isTransitioning: boolean = false;
	private backButtonElement: HTMLElement | null = null;
	private pendingElement: HTMLElement | null = null;
	private defaultTransition: ViewTransition = {
		duration: 300,
		easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
	};
	private defaultEffectKey: string = 'fade';
	private showBackButton: boolean = true;
	private backText: string = '←';
	private closeText: string = '×';
	
	// Static registry for transition effects
	private static transitionRegistry: Map<string, TransitionEffect> = new Map();

	// Observed attributes for web component
	static get observedAttributes(): string[] {
		return ['effect', 'back-button', 'back-button-text', 'close-button-text'];
	}

	constructor() {
		super();
		StackView.injectDefaultStyles();
		this.createBackButton();
		StackView.registerBuiltInTransitions();
	}

	/**
	 * Called when observed attributes change
	 */
	attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
		if (name === 'effect' && newValue) {
			this.defaultEffectKey = newValue;
		} else if (name === 'back-button') {
			this.showBackButton = newValue !== 'false';
			this.updateBackButton();
		} else if (name === 'back-button-text' && newValue) {
			this.backText = newValue;
			this.updateBackButton();
		} else if (name === 'close-button-text' && newValue) {
			this.closeText = newValue;
			this.updateBackButton();
		}
	}

	/**
	 * Get the default effect
	 */
	public get effect(): string {
		return this.defaultEffectKey;
	}

	/**
	 * Set the default effect
	 */
	public set effect(value: string) {
		this.defaultEffectKey = value;
		this.setAttribute('effect', value);
	}

	/**
	 * Get back button visibility
	 */
	public get backButton(): boolean {
		return this.showBackButton;
	}

	/**
	 * Set back button visibility
	 */
	public set backButton(value: boolean) {
		this.showBackButton = value;
		this.setAttribute('back-button', value.toString());
		this.updateBackButton();
	}

	/**
	 * Get back button text
	 */
	public get backButtonText(): string {
		return this.backText;
	}

	/**
	 * Set back button text
	 */
	public set backButtonText(value: string) {
		this.backText = value;
		this.setAttribute('back-button-text', value);
		this.updateBackButton();
	}

	/**
	 * Get close button text
	 */
	public get closeButtonText(): string {
		return this.closeText;
	}

	/**
	 * Set close button text
	 */
	public set closeButtonText(value: string) {
		this.closeText = value;
		this.setAttribute('close-button-text', value);
		this.updateBackButton();
	}

	/**
	 * Register a custom transition effect
	 */
	public static registerTransition(key: string, effect: TransitionEffect): void {
		StackView.transitionRegistry.set(key, effect);
	}

	/**
	 * Get a registered transition effect
	 */
	private static getTransition(key: string): TransitionEffect | undefined {
		return StackView.transitionRegistry.get(key);
	}

	/**
	 * Inject minimal default styles for stack-view element (called automatically)
	 * Adds only the essential display:block style with lowest possible specificity
	 */
	private static injectDefaultStyles(): void {
		// Check if already injected
		if (document.getElementById('stackview-defaults')) {
			return;
		}

		const style = document.createElement('style');
		style.id = 'stackview-defaults';
		// Use element selector only (lowest specificity) - easily overridden by any class or id
		style.textContent = `stack-view { display: block; }`;
		
		// Insert at the beginning of head for lowest priority
		if (document.head.firstChild) {
			document.head.insertBefore(style, document.head.firstChild);
		} else {
			document.head.appendChild(style);
		}
	}

	/**
	 * Register built-in transition effects
	 */
	private static registerBuiltInTransitions(): void {
		if (StackView.transitionRegistry.size > 0) return; // Already registered

		// Fade transition
		StackView.registerTransition('fade', {
			enter: (element) => {
				element.style.opacity = '0';
			},
			exit: (element) => {
				element.style.opacity = '0';
			},
			cleanup: (element) => {
				element.style.opacity = '';
			}
		});

		// Slide transition
		StackView.registerTransition('slide', {
			enter: (element) => {
				element.style.transform = 'translateX(100%)';
			},
			exit: (element) => {
				element.style.transform = 'translateX(-100%)';
			},
			cleanup: (element) => {
				element.style.transform = '';
			}
		});

		// Scale transition
		StackView.registerTransition('scale', {
			enter: (element) => {
				element.style.transform = 'scale(0.8)';
				element.style.opacity = '0';
			},
			exit: (element) => {
				element.style.transform = 'scale(1.2)';
				element.style.opacity = '0';
			},
			cleanup: (element) => {
				element.style.transform = '';
				element.style.opacity = '';
			}
		});
	}

	/**
	 * Create and setup the back/close button
	 */
	private createBackButton(): void {
		this.backButtonElement = document.createElement('button');
		this.backButtonElement.className = 'stackview-back-button';

		this.backButtonElement.addEventListener('click', async () => {
			await this.complete();
		});

		this.updateBackButton();
	}

	/**
	 * Update the back button appearance and visibility
	 */
	private updateBackButton(): void {
		if (!this.backButtonElement) return;

		if (this.showBackButton) {
			if (!this.contains(this.backButtonElement)) {
				this.insertBefore(this.backButtonElement, this.firstChild);
			}
		} else {
			if (this.backButtonElement.parentElement) {
				this.backButtonElement.parentElement.removeChild(this.backButtonElement);
			}
		}

		const hasHistory = this.canGoBack();
		const hasCurrentView = this.currentView !== null;

		if (!hasCurrentView) {
			this.backButtonElement.style.opacity = '0';
			this.backButtonElement.style.visibility = 'hidden';
			return;
		}

		this.backButtonElement.style.opacity = '1';
		this.backButtonElement.style.visibility = 'visible';

		if (hasHistory) {
			this.backButtonElement.innerHTML = this.backText;
		} else {
			this.backButtonElement.innerHTML = this.closeText;
		}
	}

	/**
	 * Begin a new view with a DOM element and show quick effect
	 */
	public async begin(
		element: HTMLElement,
		effectKey?: string,
		transition?: Partial<ViewTransition>
	): Promise<void> {
		// If element is already the current view OR is currently being transitioned to, exit early
		if (this.currentView === element || this.pendingElement === element) {
			return;
		}

		// Set pending element to prevent concurrent operations on same element
		this.pendingElement = element;

		if (this.isTransitioning) {
			await this.waitForTransition();
		}

		// Check if element already exists in history
		const existingIndex = this.viewHistory.findIndex(
			item => item.element === element
		);

		if (existingIndex !== -1) {
			// Element exists in history, bring it to top
			await this.bringToTop(existingIndex, effectKey, transition);
			this.pendingElement = null; // Clear pending state
			return;
		}

		const viewId = this.generateViewId();

		// Call stackViewHiding on current view before replacing it
		if (this.currentView) {
			await this.callLifecycleMethod(this.currentView, 'stackViewHiding');
		}

		// Store current view in history if exists
		if (this.currentView) {
			this.addToHistory(this.currentView, viewId, this.normalizeEffectKey(effectKey), transition);
		}

		// Call stackViewShowing on new element before showing it
		await this.callLifecycleMethod(element, 'stackViewShowing');

		// Setup new view - use element directly without cloning
		this.setupViewElement(element, transition);

		// Transition to new view
		await this.transitionToView(element, effectKey, transition);

		if (this.currentView) {
			await this.callLifecycleMethod(this.currentView, 'stackViewHidden');
		}
		this.currentView = element;
		this.pendingElement = null; // Clear pending state
		this.updateBackButton();
	}

	/**
	 * Bring an existing element from history to the top (current view)
	 */
	private async bringToTop(
		historyIndex: number,
		effectKey?: string,
		transition?: Partial<ViewTransition>
	): Promise<void> {
		if (historyIndex < 0 || historyIndex >= this.viewHistory.length) {
			return;
		}

		// Get the existing view from history
		const existingView = this.viewHistory[historyIndex];
		const existingElement = existingView.element;

		// Remove it from its current position in history
		this.viewHistory.splice(historyIndex, 1);

		// Call stackViewHiding on current view before replacing it
		if (this.currentView) {
			await this.callLifecycleMethod(this.currentView, 'stackViewHiding');
		}

		// Store current view in history if exists
		if (this.currentView) {
			const viewId = this.generateViewId();
			this.addToHistory(this.currentView, viewId, this.normalizeEffectKey(effectKey), transition);
			// Call stackViewHidden after moving to history
			await this.callLifecycleMethod(this.currentView, 'stackViewHidden');
		}

		// Call stackViewShowing on existing element before showing it
		await this.callLifecycleMethod(existingElement, 'stackViewShowing');

		// Clean up any inline styles from the existing element
		this.resetElementStyles(existingElement);

		// Setup and transition to the existing element
		this.setupViewElement(existingElement, transition);
		await this.transitionToView(existingElement, effectKey, transition);

		this.currentView = existingElement;
		this.updateBackButton();
	}

	/**
	 * Complete current view and return to previous (or close if no history)
	 */
	public async complete(): Promise<void> {
		if (this.isTransitioning) {
			await this.waitForTransition();
		}

		if (!this.currentView) {
			return;
		}

		// Call stackViewHiding on current view before going back or closing
		await this.callLifecycleMethod(this.currentView, 'stackViewHiding');

		if (this.canGoBack()) {
			// Go back to previous view
			const previousView = this.viewHistory.pop()!;
			const previousElement = previousView.element;
			const effectKey = previousView.effectKey;
			const transition = previousView.transition;

			// Call stackViewShowing on previous element before showing it
			await this.callLifecycleMethod(previousElement, 'stackViewShowing');

			// Reset any inline styles that might affect visibility
			this.resetElementStyles(previousElement);

			// Setup the previous element with transition
			this.setupViewElement(previousElement, transition);

			// Transition back to previous view with reverse effect
			await this.transitionBackToView(previousElement, effectKey, transition);

			if (this.currentView) {
				await this.callLifecycleMethod(this.currentView, 'stackViewHidden');
			}

			// Set as current view
			this.currentView = previousElement;
		} else {
			// No history, close current view with animation
			await this.closeCurrentView();
		}

		this.updateBackButton();
	}

	/**
	 * Get the current view history
	 */
	public getHistory(): ViewHistoryItem[] {
		return [...this.viewHistory];
	}

	/**
	 * Clear all history
	 */
	public clearHistory(): void {
		this.viewHistory.forEach(item => {
			if (item.element.parentNode) {
				item.element.remove();
			}
		});
		this.viewHistory = [];
		this.updateBackButton();
	}

	/**
	 * Clear history items of a specific type
	 * @param type - Constructor function or class of the type to clear
	 */
	public clearHistoryForType<T extends HTMLElement>(
		type: new (...args: any[]) => T
	): void {
		// Find items to remove
		const itemsToRemove = this.viewHistory.filter(
			item => item.element instanceof type
		);

		// Remove elements from DOM
		itemsToRemove.forEach(item => {
			this.terminateView(item.element);
		});

		// Remove items from history array
		this.viewHistory = this.viewHistory.filter(
			item => !(item.element instanceof type)
		);
	}

	/**
	 * Go back multiple steps in history
	 */
	public async goBack(steps: number = 1): Promise<void> {
		for (let i = 0; i < steps && this.viewHistory.length > 0; i++) {
			await this.complete();
		}
	}

	/**
	 * Get the current view element
	 */
	public getCurrentView(): HTMLElement | null {
		return this.currentView;
	}

	/**
	 * Check if there are previous views available
	 */
	public canGoBack(): boolean {
		return this.viewHistory.length > 0;
	}

	/**
	 * Terminate a specific view - closes it if current, removes from history if exists
	 */
	public async terminateView(element: HTMLElement): Promise<void> {
		// If it's the current view, close it
		if (this.currentView === element) {
			await this.complete();
			return;
		}

		// Check if element exists in history and remove it
		const existingIndex = this.viewHistory.findIndex(
			item => item.element === element
		);
		if (existingIndex !== -1) {
			// Remove from history chain
			this.viewHistory.splice(existingIndex, 1);

			// Remove from DOM if it's still attached somewhere
			if (element.parentNode) {
				element.parentNode.removeChild(element);
			}
		}
	}

	/**
	 * Set default transition settings
	 */
	public setDefaultTransition(transition: Partial<ViewTransition>): void {
		this.defaultTransition = { ...this.defaultTransition, ...transition };
	}

	// Private helper methods

	private generateViewId(): string {
		return `view_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	}

	/**
	 * Call a lifecycle method on an element if it exists
	 */
	private async callLifecycleMethod(
		element: HTMLElement,
		methodName: string
	): Promise<void> {
		if (
			methodName in element &&
			typeof (element as any)[methodName] === 'function'
		) {
			try {
				await (element as any)[methodName](this);
			} catch (error) {
				console.warn(`Error calling ${methodName} on element:`, error);
			}
		}
	}

	private addToHistory(
		element: HTMLElement,
		viewId: string,
		effectKey: string,
		transition?: Partial<ViewTransition>
	): void {
		const historyItem: ViewHistoryItem = {
			element: element, // Store the original element directly without cloning
			timestamp: Date.now(),
			id: viewId,
			effectKey: effectKey,
			transition: transition
		};
		this.viewHistory.push(historyItem);
	}

	private resetElementStyles(element: HTMLElement): void {
		element.style.opacity = '';
		element.style.visibility = '';
		element.style.display = '';
		element.style.transform = '';
	}

	private setupViewElement(
		element: HTMLElement,
		transition?: Partial<ViewTransition>
	): void {
		const finalTransition = { ...this.defaultTransition, ...transition };
		const duration = finalTransition.duration || 300;
		const easing = finalTransition.easing || 'ease';

		element.classList.add('stackview-item');
		element.style.transition = `opacity ${duration}ms ${easing}, transform ${duration}ms ${easing}`;
	}

	private normalizeEffectKey(effectKey?: string): string {
		return effectKey || this.defaultEffectKey;
	}

	private mergeTransition(transition?: Partial<ViewTransition>): ViewTransition {
		return { ...this.defaultTransition, ...transition };
	}

	/**
	 * Universal transition engine
	 * @param incomingElement - Element to show (null to just close current)
	 * @param effectKey - Transition effect key
	 * @param transition - Transition settings
	 * @param reverse - If true, reverses enter/exit (for going back)
	 */
	private async performTransition(
		incomingElement: HTMLElement | null,
		effectKey?: string,
		transition?: Partial<ViewTransition>,
		reverse: boolean = false
	): Promise<void> {
		this.isTransitioning = true;
		const finalTransition = this.mergeTransition(transition);
		const normalizedKey = this.normalizeEffectKey(effectKey);
		const effect = StackView.getTransition(normalizedKey);

		if (!effect) {
			console.warn(`Transition effect "${normalizedKey}" not found, using fade`);
			return this.performTransition(incomingElement, 'fade', transition, reverse);
		}

		return new Promise(resolve => {
			const outgoingElement = this.currentView;

			// Phase 1: Setup incoming element (if exists)
			if (incomingElement) {
				// Apply initial state based on direction
				reverse ? effect.exit(incomingElement) : effect.enter(incomingElement);
				this.appendChild(incomingElement);
				// Force reflow
				incomingElement.offsetHeight;
			}

			// Phase 2: Start animation
			requestAnimationFrame(() => {
				// Animate incoming element to normal state
				if (incomingElement) {
					effect.cleanup(incomingElement);
				}

				// Animate outgoing element out
				if (outgoingElement && outgoingElement !== incomingElement && outgoingElement.parentNode) {
					reverse ? effect.enter(outgoingElement) : effect.exit(outgoingElement);
				}

				// Phase 3: Cleanup after animation completes
				setTimeout(() => {
					if (outgoingElement && outgoingElement !== incomingElement && outgoingElement.parentNode) {
						effect.cleanup(outgoingElement);
						outgoingElement.remove();
					}

					this.isTransitioning = false;
					resolve();
				}, finalTransition.duration || 300);
			});
		});
	}

	private async transitionToView(
		newElement: HTMLElement,
		effectKey?: string,
		transition?: Partial<ViewTransition>
	): Promise<void> {
		return this.performTransition(newElement, effectKey, transition, false);
	}

	private async closeCurrentView(): Promise<void> {
		if (!this.currentView) {
			return;
		}
		await this.performTransition(null, this.defaultEffectKey, undefined, false);
		await this.callLifecycleMethod(this.currentView!, 'stackViewHidden');
		this.currentView = null;
	}

	private async transitionBackToView(
		previousElement: HTMLElement,
		effectKey?: string,
		transition?: Partial<ViewTransition>
	): Promise<void> {
		return this.performTransition(previousElement, effectKey, transition, true);
	}

	private async waitForTransition(): Promise<void> {
		return new Promise(resolve => {
			const checkTransition = () => {
				if (!this.isTransitioning) {
					resolve();
				} else {
					requestAnimationFrame(checkTransition);
				}
			};
			checkTransition();
		});
	}
}

export default StackView;

// Register the custom element
if (!customElements.get('stack-view')) {
	customElements.define('stack-view', StackView);
}
