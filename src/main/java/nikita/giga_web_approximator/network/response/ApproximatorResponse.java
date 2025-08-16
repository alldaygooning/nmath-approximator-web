package nikita.giga_web_approximator.network.response;

import java.util.List;

public class ApproximatorResponse {
	private List<FunctionApproximationWrapper> wrappers;

	public List<FunctionApproximationWrapper> getWrappers() {
		return wrappers;
	}

	public void setWrappers(List<FunctionApproximationWrapper> wrappers) {
		this.wrappers = wrappers;
	}
}
