package nikita.giga_web_approximator.network;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import nikita.giga_web_approximator.exception.InvalidPointException;
import nikita.giga_web_approximator.network.response.ApproximatorResponse;
import nikita.giga_web_approximator.network.response.FunctionApproximationWrapper;
import nikita.math.construct.Precision;
import nikita.math.construct.point.Point;
import nikita.math.exception.solver.approximate.FunctionApproximationException;
import nikita.math.solver.approximate.FunctionApproximation;
import nikita.math.solver.approximate.FunctionApproximator;

@RestController
public class SolverController {

	@PostMapping("/solver/approximator/api")
	public ResponseEntity<ApproximatorResponse> solve(@RequestBody ApproximatorRequest request) {
		ApproximatorResponse response = new ApproximatorResponse();
		List<Point> points = null;
		String sharedErrorMessage = null;
		try {
			points = request.getParsedPoints();
			if (points.size() == 0) {
				sharedErrorMessage = "No points were provided.";
			}
		} catch (InvalidPointException e) {
			sharedErrorMessage = e.getMessage();
		}

		Precision precision = new Precision("0.000000000000000000001");
		List<FunctionApproximationWrapper> approximationWrappers = new ArrayList<FunctionApproximationWrapper>();
		for (String method : request.getMethods()) {
			FunctionApproximationWrapper approximationWrapper = new FunctionApproximationWrapper();
			approximationWrappers.add(approximationWrapper);

			String[] input = method.split("\\-");
			String shortName = input[0];
			String mode = null;
			if (input.length > 1) {
				mode = input[1];
			}

			approximationWrapper.setApproximatorFullName(FunctionApproximator.getApproximator(shortName, mode).getFullName());
			if (sharedErrorMessage != null) {
				approximationWrapper.setSuccessful(false);
				approximationWrapper.setMessage(sharedErrorMessage);
				continue;
			}
			try {
				FunctionApproximation approximation = FunctionApproximator.approximate(points, precision, method);
				approximationWrapper.setSuccessful(true);
				approximationWrapper.setApproximation(approximation);
			} catch (FunctionApproximationException e) {
				approximationWrapper.setSuccessful(false);
				approximationWrapper.setMessage(e.getMessage());
			} catch (StringIndexOutOfBoundsException e) {
				approximationWrapper.setSuccessful(false);
				approximationWrapper.setMessage("Failed to approximate due to Precision limitations.");
			} catch (Exception e) {
				approximationWrapper.setSuccessful(false);
				approximationWrapper.setMessage(String.format("Unexpected Error occured: %s.", e.getMessage()));
			}

		}

		response.setWrappers(approximationWrappers);
		return ResponseEntity.ok(response);
	}
}
