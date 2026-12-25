@Serializable
data class SolCountdownDto(
    val statute: String,
    @SerialName("service_date") val serviceDate: String,
    @SerialName("deadline_date") val deadlineDate: String,
    @SerialName("days_remaining") val daysRemaining: Int,
    val urgency: String,
)