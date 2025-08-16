window.mathJaxQueue = window.mathJaxQueue || [];

function safeTypeset() {
	return new Promise((resolve) => {
		if (window.mathJaxReady) {
			MathJax.typesetPromise().then(resolve);
		} else {
			window.mathJaxQueue.push(() => {
				MathJax.typesetPromise().then(resolve);
			});
		}
	});
}

export class SolutionDisplay {
	constructor(container, calculator) {
		this.container = container;
		this.backButton = this.container.querySelector('#nav-back-button');
		this.forwardButton = this.container.querySelector('#nav-forward-button');
		this.pageName = this.container.querySelector("#page-name");
		this.pageNumber = this.container.querySelector("#page-number");
		this.calculator = calculator;

		this.pages = [];
		this.currentPage = -1;

		this.#addEventListeners();
		this.#addDownloadEventListener();
	}

	#addEventListeners() {
		this.backButton.addEventListener("click", () => {
			if (this.currentPage === -1) return;
			this.move(1);
			this.updateCount();
		});

		this.forwardButton.addEventListener("click", () => {
			if (this.currentPage === -1) return;
			this.move(-1);
			this.updateCount();
		});
	}

	#addDownloadEventListener() {
		this.container.addEventListener('click', (e) => {
			if (e.target.closest('#nav-back-button') || e.target.closest('#nav-forward-button')) {
				return;
			}
			this.downloadJson();
		});
	}

	clear() {
		for (let i = 0; i < this.pages.length; i++) {
			this.calculator.remove(i);
		}
		this.pages = [];
		this.currentPage = -1;
	}

	add(page) {
		this.pages.push(page);
		this.move(1);
		this.updateCount();
		if (page.successful) {
			this.calculator.set(page.approximation.getLatex(), this.currentPage);
			this.updateGraphDisplay();
		}
	}

	async display(page) {
		const currentSolution = this.container.querySelector(".solution");
		if (currentSolution) currentSolution.remove();

		this.pageName.innerText = page.getName();

		const newSolution = document.createElement("div");
		newSolution.classList.add("solution");
		newSolution.innerHTML = page.getElement();
		this.container.appendChild(newSolution);

		const checkbox = newSolution.querySelector('.always-display-checkbox');
		if (checkbox) {
			checkbox.addEventListener('change', (e) => {
				page.alwaysDisplay = e.target.checked;
				this.updateGraphDisplay();
			});
		}
		await safeTypeset();
	}

	move(value) {
		this.calculator.unselect(this.currentPage);
		this.currentPage = this.currentPage + value;

		if (this.pages.length === 0) {
			this.currentPage = -1;
			return;
		} else if (this.currentPage > this.pages.length - 1) {
			this.currentPage = 0;
		} else if (this.currentPage < 0) {
			this.currentPage = this.pages.length - 1;
		}

		const page = this.pages[this.currentPage];
		this.display(page);
		this.updateGraphDisplay();
	}

	updateCount() {
		this.pageNumber.innerText = `${this.currentPage + 1}/${this.pages.length}`;
	}

	updateGraphDisplay() {
		for (let i = 0; i < this.pages.length; i++) {
			this.calculator.remove(i);
		}

		for (let i = 0; i < this.pages.length; i++) {
			const page = this.pages[i];
			if (page.successful && (page.alwaysDisplay || i === this.currentPage)) {
				this.calculator.set(page.approximation.getLatex(), i);
				if (i === this.currentPage) {
					this.calculator.select(i);
				} else {
					this.calculator.unselect(i);
				}
			}
		}
	}

	downloadJson() {
		const data = this.pages.map(page => {
			const basicData = {
				approximator: page.approximator,
				successful: page.successful,
				alwaysDisplay: page.alwaysDisplay
			};

			if (page.successful && page.approximation) {
				basicData.approximation = {
					approximated: page.approximation.approximated,
					deviation: page.approximation.deviation,
					standardDeviation: page.approximation.standardDeviation,
					determination: page.approximation.determination,
					correlation: page.approximation.correlation,
					points: page.approximation.points,
					approximatedPoints: page.approximation.approximatedPoints,
					epsilons: page.approximation.epsilons,
					latex: page.approximation.getLatex()
				};
			} else {
				basicData.message = page.message;
			}

			return basicData;
		});

		const jsonStr = JSON.stringify(data, null, 2);

		const blob = new Blob([jsonStr], { type: "application/json" });
		const url = URL.createObjectURL(blob);

		const a = document.createElement("a");
		a.href = url;
		a.download = "solution-data.json";
		document.body.appendChild(a);
		a.click();

		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	}
}

export class SolutionPage {
	constructor(successful, approximator) {
		this.successful = successful;
		this.approximator = approximator;
		this.approximation = null;
		this.alwaysDisplay = true;
	}

	static get(successful, approximator, messageOrApproximation) {
		const page = new SolutionPage(successful, approximator);
		if (page.successful) {
			page.approximation = messageOrApproximation;
		} else {
			page.message = messageOrApproximation;
		}
		return page;
	}

	getName() {
		return this.approximator;
	}

	getElement() {
		if (this.successful) {
			return `<div class="approximation">$${this.approximation.getLatex()}$</div>
                    <div class="approximation-info">
                        <div class="approximation-info-panel">$S = ${this.approximation.deviation}$</div>
                        <div class="approximation-info-panel">$\\delta = ${this.approximation.standardDeviation}$</div>
                        <div class="approximation-info-panel">$ R^2 = ${this.approximation.determination} $</div>
                        <div class="approximation-info-panel">${this.approximation.getCorrelation()}</div>
                    </div>
                    <div class="display-toggle">
                        <label>
                            <input type="checkbox" class="always-display-checkbox" ${this.alwaysDisplay ? 'checked' : ''}>Always drawn
                        </label>
                    </div>
                    ${this.approximation.getTable().outerHTML}`;
		}
		return this.message;
	}
}

export class FunctionApproximation {
	constructor(approximated, deviation, standardDeviation, determination, correlation, points, approximatedPoints, epsilons) {
		this.approximated = approximated;
		this.deviation = deviation;
		this.standardDeviation = standardDeviation;
		this.determination = determination;
		this.correlation = correlation;
		this.points = points;
		this.approximatedPoints = approximatedPoints;
		this.epsilons = epsilons;
	}

	getLatex() {
		try {
			const node = math.parse(this.approximated.replace("Log", "log"));
			return node.toTex();
		} catch (error) {
			console.error("Error generating LaTeX:", error);
			return "";
		}
	}

	getCorrelation() {
		if (!this.correlation) {
			return "";
		}
		return `$ r = ${this.correlation}$`;
	}

	getTable() {
		const table = document.createElement("table");
		table.classList.add("solution-table");

		const headerRow = document.createElement("tr");
		const headers = ["$x_i$", "$y_i$", "$\\varphi(x_i)$", "$\\varepsilon_i$"];
		headers.forEach(headerText => {
			const th = document.createElement("th");
			th.textContent = headerText;
			headerRow.appendChild(th);
		});
		table.appendChild(headerRow);

		for (let i = 0; i < this.points.length; i++) {
			const row = document.createElement("tr");

			const cellX = document.createElement("td");
			cellX.textContent = this.points[i].x;
			row.appendChild(cellX);

			const cellY = document.createElement("td");
			cellY.textContent = this.points[i].y;
			row.appendChild(cellY);

			const cellApproxY = document.createElement("td");
			cellApproxY.textContent = (this.approximatedPoints && this.approximatedPoints[i])
				? this.approximatedPoints[i].y
				: "";
			row.appendChild(cellApproxY);

			const cellEpsilon = document.createElement("td");
			cellEpsilon.textContent = (this.epsilons && this.epsilons[i] !== undefined)
				? this.epsilons[i]
				: "";
			row.appendChild(cellEpsilon);

			table.appendChild(row);
		}

		return table;
	}
}
