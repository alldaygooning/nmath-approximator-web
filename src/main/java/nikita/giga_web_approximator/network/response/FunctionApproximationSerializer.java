package nikita.giga_web_approximator.network.response;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.fasterxml.jackson.databind.ser.std.StdSerializer;

import nikita.math.construct.point.Point;
import nikita.math.solver.approximate.FunctionApproximation;

public class FunctionApproximationSerializer extends StdSerializer<FunctionApproximation> {
	private static final long serialVersionUID = 1L;

	public FunctionApproximationSerializer() {
		this(null);
	}

	public FunctionApproximationSerializer(Class<FunctionApproximation> t) {
		super(t);
	}

	@Override
	public void serialize(FunctionApproximation approximation, JsonGenerator gen, SerializerProvider provider) throws IOException {
		gen.writeStartObject();
		gen.writeStringField("approximated", approximation.get().toString(approximation.getPrecision()));
		gen.writeStringField("deviation", approximation.getDeviation().toPlainString());
		gen.writeStringField("standardDeviation", approximation.getStandardDeviation().toPlainString());
		gen.writeStringField("determination", approximation.getDetermination().toPlainString());

		Optional<BigDecimal> correlation = approximation.getCorrelation();
		if (correlation.isPresent()) {
			gen.writeStringField("correlation", correlation.get().toPlainString());
		}

		gen.writeArrayFieldStart("approximatedPoints");
		List<Point> points = approximation.getApproximatedPoints();
		for (Point p : points) {
			gen.writeStartObject();
			gen.writeStringField("x", p.getX().toPlainString());
			gen.writeStringField("y", p.getY().toPlainString());
			gen.writeEndObject();
		}
		gen.writeEndArray();

		gen.writeArrayFieldStart("epsilons");
		List<BigDecimal> epsilons = approximation.getEpsilons();
		for (BigDecimal epsilon : epsilons) {
			gen.writeString(epsilon.toPlainString());
		}
		gen.writeEndArray();

		gen.writeEndObject();
	}
}
