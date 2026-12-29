package nativeplants.planner.vocabulary;

/**
 * One value from the NC State Extension Plant Toolbox
 * (https://plants.ces.ncsu.edu/find_a_plant/).
 *
 * <p>Every enum in this package copies NC State's wording character for
 * character. Do not tidy the labels.
 */
public interface Term {

	/**
	 * The number that a saved plan stores for this value, one digit per
	 * square. It started as NC State's own id for the value. It must never
	 * change and must stay between 1 and 9, because 0 means "not painted".
	 */
	int code();

	/** NC State's wording for the value. */
	String label();

	/** The constant name, used as the key in the catalog file and in requests. */
	String name();
}
