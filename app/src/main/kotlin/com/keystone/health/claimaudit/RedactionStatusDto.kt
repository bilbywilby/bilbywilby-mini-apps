@Serializable
data class RedactionStatusDto(
    val scrubAlgorithm: String,
    val redactedFieldCount: Int,
    val verified: Boolean
)
