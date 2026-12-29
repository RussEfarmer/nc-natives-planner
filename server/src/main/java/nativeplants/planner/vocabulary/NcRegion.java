package nativeplants.planner.vocabulary;

/** NC State's "NC Region" values. A plan has one region for the whole ground. */
public enum NcRegion implements Term {

	COASTAL(1, "Coastal"),
	MOUNTAINS(2, "Mountains"),
	PIEDMONT(3, "Piedmont");

	private final int code;
	private final String label;

	NcRegion(int code, String label) {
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
