package nativeplants.planner.vocabulary;

/** NC State's "Soil pH" values, listed from the most acid to the most alkaline. */
public enum SoilPh implements Term {

	ACID(1, "Acid (<6.0)"),
	NEUTRAL(2, "Neutral (6.0-8.0)"),
	ALKALINE(3, "Alkaline (>8.0)");

	private final int code;
	private final String label;

	SoilPh(int code, String label) {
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
