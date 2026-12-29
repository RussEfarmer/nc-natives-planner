package nativeplants.planner.vocabulary;

import java.util.Arrays;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Serves the term lists to the browser, so the browser never keeps its own
 * copy of NC State's wording.
 */
@RestController
public class VocabularyController {

	/** One term as the browser receives it. */
	public record TermView(String id, int code, String label) {

		static TermView of(Term term) {
			return new TermView(term.name(), term.code(), term.label());
		}
	}

	/** All term lists. Each list is in the order it is shown on the page. */
	public record Vocabulary(
			List<TermView> light,
			List<TermView> soilDrainage,
			List<TermView> soilPh,
			List<TermView> ncRegion) {
	}

	private static final Vocabulary VOCABULARY = new Vocabulary(
			views(Light.values()),
			views(SoilDrainage.values()),
			views(SoilPh.values()),
			views(NcRegion.values()));

	@GetMapping("/api/vocabulary")
	public Vocabulary vocabulary() {
		return VOCABULARY;
	}

	private static List<TermView> views(Term[] terms) {
		return Arrays.stream(terms).map(TermView::of).toList();
	}
}
