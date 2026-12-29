package nativeplants.planner.vocabulary;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.params.provider.Arguments.arguments;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

/**
 * A saved plan stores one digit per square: the code of the value painted
 * there, or 0 for "not painted". So within one list, every code must be a
 * single digit from 1 to 9 and must belong to one value only.
 */
class TermCodesTests {

	static Stream<Arguments> termLists() {
		return Stream.of(
				arguments("Light", Light.values()),
				arguments("Soil Drainage", SoilDrainage.values()),
				arguments("Soil pH", SoilPh.values()),
				arguments("NC Region", NcRegion.values()));
	}

	@ParameterizedTest(name = "{0}")
	@MethodSource("termLists")
	void everyCodeIsOneDigitFrom1To9(String listName, Term[] terms) {
		assertThat(codes(terms)).allSatisfy(code -> assertThat(code).isBetween(1, 9));
	}

	@ParameterizedTest(name = "{0}")
	@MethodSource("termLists")
	void noTwoValuesShareACode(String listName, Term[] terms) {
		assertThat(codes(terms)).doesNotHaveDuplicates();
	}

	private static List<Integer> codes(Term[] terms) {
		return Arrays.stream(terms).map(Term::code).toList();
	}
}
