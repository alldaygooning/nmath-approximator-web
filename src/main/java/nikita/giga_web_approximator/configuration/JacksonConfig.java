package nikita.giga_web_approximator.configuration;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.fasterxml.jackson.databind.module.SimpleModule;

import nikita.giga_web_approximator.network.response.FunctionApproximationSerializer;
import nikita.math.solver.approximate.FunctionApproximation;

@Configuration
public class JacksonConfig {

	@Bean
	public SimpleModule functionApproximationModule() {
		SimpleModule module = new SimpleModule();
		module.addSerializer(FunctionApproximation.class, new FunctionApproximationSerializer());
		return module;
	}

}