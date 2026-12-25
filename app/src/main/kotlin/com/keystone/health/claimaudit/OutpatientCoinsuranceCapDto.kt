@Serializable
data class OutpatientCoinsuranceCapDto(
    val cappedCents: Int,
    val billedShareCents: Int,
    val capRuleId: String
)
