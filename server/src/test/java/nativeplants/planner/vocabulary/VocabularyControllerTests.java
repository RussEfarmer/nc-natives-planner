package nativeplants.planner.vocabulary;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import com.jayway.jsonpath.JsonPath;

/**
 * The expected values below were copied from the NC State Extension Plant
 * Toolbox (https://plants.ces.ncsu.edu/ajax_filters/) on 2026-12-22: NC
 * State's id, then its wording. If one of these tests fails, the wording or
 * a code in the vocabulary package was changed. Saved plans store the codes,
 * so do not "fix" this test without checking NC State and the saved plans.
 */
@WebMvcTest(VocabularyController.class)
class VocabularyControllerTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void servesTheFourListsAndNothingElse() throws Exception {
		Map<String, Object> lists = JsonPath.read(vocabularyJson(), "$");

		assertThat(lists.keySet()).containsExactlyInAnyOrder("light", "soilDrainage", "soilPh", "ncRegion");
	}

	@Test
	void servesNcStatesExactWordingForLight() throws Exception {
		assertThat(terms("light")).containsExactlyInAnyOrder(
				"FULL_SUN | 1 | Full sun (6 or more hours of direct sunlight a day)",
				"PARTIAL_SHADE | 2 | Partial Shade (Direct sunlight only part of the day, 2-6 hours)",
				"DAPPLED_SUNLIGHT | 3 | Dappled Sunlight (Shade through upper canopy all day)",
				"DEEP_SHADE | 4 | Deep shade (Less than 2 hours to no direct sunlight)");
	}

	@Test
	void servesNcStatesExactWordingForSoilDrainage() throws Exception {
		assertThat(terms("soilDrainage")).containsExactlyInAnyOrder(
				"GOOD_DRAINAGE | 1 | Good Drainage",
				"OCCASIONALLY_WET | 2 | Occasionally Wet",
				"FREQUENT_STANDING_WATER | 3 | Frequent Standing Water",
				"MOIST | 4 | Moist",
				"OCCASIONALLY_DRY | 5 | Occasionally Dry",
				"VERY_DRY | 6 | Very Dry",
				"OCCASIONAL_FLOODING | 7 | Occasional Flooding");
	}

	@Test
	void servesNcStatesExactWordingForSoilPh() throws Exception {
		assertThat(terms("soilPh")).containsExactlyInAnyOrder(
				"ACID | 1 | Acid (<6.0)",
				"NEUTRAL | 2 | Neutral (6.0-8.0)",
				"ALKALINE | 3 | Alkaline (>8.0)");
	}

	@Test
	void servesNcStatesExactWordingForNcRegion() throws Exception {
		assertThat(terms("ncRegion")).containsExactlyInAnyOrder(
				"COASTAL | 1 | Coastal",
				"MOUNTAINS | 2 | Mountains",
				"PIEDMONT | 3 | Piedmont");
	}

	private String vocabularyJson() throws Exception {
		return mockMvc.perform(get("/api/vocabulary"))
				.andExpect(status().isOk())
				.andReturn()
				.getResponse()
				.getContentAsString();
	}

	/** Each term of one list as "id | code | label", so a failure shows the whole term. */
	private List<String> terms(String listName) throws Exception {
		List<Map<String, Object>> terms = JsonPath.read(vocabularyJson(), "$." + listName);
		return terms.stream()
				.map(term -> term.get("id") + " | " + term.get("code") + " | " + term.get("label"))
				.toList();
	}
}
