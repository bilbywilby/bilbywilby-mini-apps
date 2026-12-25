@Serializable
data class FmvGpciBreakdownDto(
    val fmvCents: Int,
    val gpciMultiplier: Double,
    val ratingArea: String
)
