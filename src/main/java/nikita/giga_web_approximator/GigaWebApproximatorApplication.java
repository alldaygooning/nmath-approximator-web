package nikita.giga_web_approximator;

import org.matheclipse.core.basic.Config;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class GigaWebApproximatorApplication {
	static {
		Config.MAX_PRECISION_APFLOAT = 8192;
		Config.DOUBLE_TOLERANCE = 1.0E-64;
	}
	public static void main(String[] args) {
		SpringApplication.run(GigaWebApproximatorApplication.class, args);
	}

}
