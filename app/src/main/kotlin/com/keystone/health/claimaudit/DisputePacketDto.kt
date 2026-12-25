@Serializable
data class DisputePacketDto(
    val packetFormCode: String,
    val missingFields: List<String>,
    val readyFlag: Boolean
)
