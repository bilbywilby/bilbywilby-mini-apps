@Serializable
data class AuditBundleDto(
    @SerialName("schema_version") val schemaVersion: Int,
    @SerialName("claim_id") val claimId: String,
    @SerialName("generated_at_utc") val generatedAtUtc: String,
    val status: String,
    val sol: SolCountdownDto? = null,
    val findings: List<EvidenceFindingDto> = emptyList(),
    val error: AuditErrorDto? = null,
)