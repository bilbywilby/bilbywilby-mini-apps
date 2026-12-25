@Serializable
data class NcciPtpEditWarningDto(
    val ncciConflict: Boolean,
    val pairedCpt: String,
    val modifierIndicator: String?
)
