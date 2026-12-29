package nativeplants.planner.vocabulary;

/**
 * NC State's "Soil Drainage" values, listed from the wettest to the driest.
 *
 * <p>NC State shows them in alphabetical order and does not rank them. The
 * order here is ours and only affects how the list is shown.
 */
public enum SoilDrainage implements Term {

	FREQUENT_STANDING_WATER(3, "Frequent Standing Water"),
	OCCASIONAL_FLOODING(7, "Occasional Flooding"),
	OCCASIONALLY_WET(2, "Occasionally Wet"),
	MOIST(4, "Moist"),
	GOOD_DRAINAGE(1, "Good Drainage"),
	OCCASIONALLY_DRY(5, "Occasionally Dry"),
	VERY_DRY(6, "Very Dry");

	private final int code;
	private final String label;

	SoilDrainage(int code, String label) {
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
