package nikita.giga_web_approximator.network.response;

import java.util.Optional;

import com.fasterxml.jackson.annotation.JsonInclude;

import nikita.math.solver.approximate.FunctionApproximation;

@JsonInclude(JsonInclude.Include.NON_ABSENT)
public class FunctionApproximationWrapper {
	private boolean successful;
	private Optional<String> message;
	private Optional<String> approximatorFullName;
	private Optional<FunctionApproximation> approximation;

	public FunctionApproximationWrapper() {
		this.message = Optional.empty();
		this.approximatorFullName = Optional.empty();
		this.approximation = Optional.empty();
	}

	public boolean isSuccessful() {
		return successful;
	}

	public void setSuccessful(boolean successful) {
		this.successful = successful;
	}

	public void setMessage(String message) {
		this.message = Optional.ofNullable(message);
	}

	public Optional<String> getMessage() {
		return message;
	}

	public void setApproximatorFullName(String approximatorFullName) {
		this.approximatorFullName = Optional.ofNullable(approximatorFullName);
	}

	public Optional<String> getApproximatorFullName() {
		return approximatorFullName;
	}

	public void setApproximation(FunctionApproximation approximation) {
		this.approximation = Optional.ofNullable(approximation);
	}

	public Optional<FunctionApproximation> getApproximation() {
		return approximation;
	}
}
