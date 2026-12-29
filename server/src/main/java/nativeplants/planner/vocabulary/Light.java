package nativeplants.planner.vocabulary;

/** NC State's "Light" values, listed from the most sun to the least. */
public enum Light implements Term {

	FULL_SUN(1, "Full sun (6 or more hours of direct sunlight a day)"),
	PARTIAL_SHADE(2, "Partial Shade (Direct sunlight only part of the day, 2-6 hours)"),
	DAPPLED_SUNLIGHT(3, "Dappled Sunlight (Shade through upper canopy all day)"),
	DEEP_SHADE(4, "Deep shade (Less than 2 hours to no direct sunlight)");

	private final int code;
	private final String label;

	Light(int code, String label) {
		this.code = code;
		this.label = label;
	}

	@Override
	public int code() {
		return code;
	}

	@Override
	public String label() {
		return label;
	}
}
