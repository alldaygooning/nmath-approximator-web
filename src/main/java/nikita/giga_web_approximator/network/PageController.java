package nikita.giga_web_approximator.network;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {

	@GetMapping("/solver/approximator")
	public String getApproximatorPage() {
		return "forward:/page/approximator.html";
	}
}