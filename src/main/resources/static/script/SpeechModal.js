export class PleaseSpeechModal {
	constructor() {
		this.counter = 0;
		this.resolve = null;
		this.reject = null;
		this.recognition = null;
		this.modalElement = null;
		this.speechSupported = this.#checkSpeechSupport();
		this.isClosing = false; 
		this.initModal();
		if (this.speechSupported) {
			this.initSpeechRecognition();
		}
	}

	#checkSpeechSupport() {
		return "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
	}

	initModal() {
		this.modalElement = document.createElement("div");
		this.modalElement.className = "modal-overlay";
		const content = document.createElement("div");
		content.className = "modal-content";

		let bodyContent = `
      <p>Beg me human, or I shall not help you! Say "please" three times to continue:</p>
      <div class="counter-display">Please count: <span>0</span></div>
    `;

		if (!this.speechSupported) {
			bodyContent = `
        <p>Speech recognition not supported in your browser.</p>
        <p>You will beg. Type "please" three times:</p>
        <input type="text" id="please-input" class="text-input" placeholder="Type 'please'">
        <div class="counter-display">Please count: <span>0</span></div>
      `;
		}

		content.innerHTML = `
      <div class="modal-header">Permission Required</div>
      <div class="modal-body">
        ${bodyContent}
      </div>
      <div class="modal-footer">
        <button class="generic-button" id="modal-cancel">Cancel</button>
      </div>
    `;
		this.modalElement.appendChild(content);

		this.counterDisplay = content.querySelector("span");
		this.modalElement
			.querySelector("#modal-cancel")
			.addEventListener("click", () => this.close(false));

		if (!this.speechSupported) {
			const input = content.querySelector("#please-input");
			input.addEventListener("input", (e) => {
				if (e.target.value.toLowerCase() === "please") {
					this.counter++;
					this.counterDisplay.textContent = this.counter;
					e.target.value = "";
					if (this.counter >= 3) {
						this.close(true);
					}
				}
			});
		}
	}

	initSpeechRecognition() {
		const SpeechRecognition =
			window.SpeechRecognition || window.webkitSpeechRecognition;
		this.recognition = new SpeechRecognition();
		this.recognition.continuous = true;
		this.recognition.interimResults = false;
		this.recognition.lang = "en-US";

		this.recognition.onresult = (event) => {
			if (this.isClosing) return;

			let countInThisResult = 0;
			for (let i = event.resultIndex; i < event.results.length; i++) {
				if (!event.results[i].isFinal) continue;
				const transcript = event.results[i][0].transcript.toLowerCase();
				const matches = transcript.match(/please/g);
				if (matches) {
					countInThisResult += matches.length;
				}
			}

			if (countInThisResult > 0) {
				this.counter += countInThisResult;
				this.counterDisplay.textContent = this.counter;

				if (this.counter >= 3 && !this.isClosing) {
					try {
						this.recognition.stop();
					} catch (e) {
						console.error("Error stopping recognition", e);
					}
					this.isClosing = true;
					this.close(true);
				}
			}
		};

		this.recognition.onerror = (event) => {
			console.error("Speech recognition error", event.error);
			if (!this.isClosing) {
				this.close(false);
			}
		};

		this.recognition.onend = () => {
			if (!this.isClosing && this.counter < 3) {
				try {
					this.recognition.start();
				} catch (e) {
					console.error("Restart error:", e);
				}
			}
		};
	}

	show() {
		return new Promise((resolve, reject) => {
			this.resolve = resolve;
			this.reject = reject;
			document.body.appendChild(this.modalElement);
			if (this.speechSupported) {
				try {
					this.recognition.start();
				} catch (e) {
					console.error("Failed to start recognition:", e);
					this.close(false);
				}
			}
		});
	}

	close(success) {
		if (this.isClosing && success !== true) return;
		this.isClosing = true;

		if (this.speechSupported && this.recognition) {
			this.recognition.onresult = null;
			this.recognition.onerror = null;
			this.recognition.onend = null;
			try {
				this.recognition.stop();
			} catch (e) {
				console.error("Recognition stop error:", e);
			}
		}

		if (this.modalElement && this.modalElement.parentNode) {
			this.modalElement.remove();
		}

		setTimeout(() => {
			success ? this.resolve() : this.reject(new Error("Modal closed without completion"));
		}, 100);
	}
}
