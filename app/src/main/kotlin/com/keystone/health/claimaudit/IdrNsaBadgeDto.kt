@Serializable
data class IdrNsaBadgeDto(
    val idrEligible: Boolean,
    val nsaProtected: Boolean,
    val noticeWindowDays: Int
)
