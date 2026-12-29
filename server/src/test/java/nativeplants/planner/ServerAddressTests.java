package nativeplants.planner;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;

/**
 * The server has no login, so it must answer this computer only. If this test
 * fails, the address setting was changed or removed, and other machines on the
 * network can reach the server. Do not change the expected value without
 * deciding how those machines are kept out.
 */
@SpringBootTest
class ServerAddressTests {

	@Autowired
	private Environment environment;

	@Test
	void listensOnThisComputerOnly() {
		assertThat(environment.getProperty("server.address")).isEqualTo("127.0.0.1");
	}
}
