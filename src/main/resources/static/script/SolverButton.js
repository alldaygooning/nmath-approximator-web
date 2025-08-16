import { SolutionDisplay, SolutionPage, FunctionApproximation } from "./solution.js";
import { PleaseSpeechModal } from "./SpeechModal.js";

export class SolveButton {
	constructor(button, form, calculator) {
		this.button = button;
		this.form = form;
		this.calculator = calculator;
		this.solutionDisplay = new SolutionDisplay(document.getElementById("solution-display"), calculator);
		this.#addEventListeners();
	}

	#addEventListeners() {
		this.button.addEventListener("click", async () => {
			try {
				const modal = new PleaseSpeechModal();
				await modal.show();

				const jsonData = this.form.getJsonData();
				await this.#sendRequest(jsonData);

			} catch (error) {
				console.log("Request failed:", error);
			}
		});
	}

	async #sendRequest(jsonData) {
		try {
			const response = await fetch("http://localhost:8080/solver/approximator/api", {
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify(jsonData)
			});

			if (!response.ok) {
				throw new Error("Network response was not ok");
			}

			const data = await response.json();
			this.#handleResponse(data);

		} catch (error) {
			console.error("There was a problem with the fetch operation:", error);
		}
	}

	#handleResponse(data) {
		this.solutionDisplay.clear();
		const points = this.form.getPoints();

		for (const wrapper of data.wrappers) {
			let page;
			if (wrapper.successful) {
				const wa = wrapper.approximation;
				const functionApproximation = new FunctionApproximation(
					wa.approximated,
					wa.deviation,
					wa.standardDeviation,
					wa.determination,
					wa.correlation,
					points,
					wa.approximatedPoints,
					wa.epsilons
				);
				page = SolutionPage.get(wrapper.successful, wrapper.approximatorFullName, functionApproximation);
			} else {
				page = SolutionPage.get(wrapper.successful, wrapper.approximatorFullName, wrapper.message);
			}
			this.solutionDisplay.add(page);
		}
	}
}