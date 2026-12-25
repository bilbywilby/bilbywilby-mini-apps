class ClaimAuditViewModel(
    private val bridge: ChaquopyPaAuditBridge,
) {
    private val _uiState = MutableStateFlow(ClaimAuditUiState())
    val uiState: StateFlow<ClaimAuditUiState> = _uiState.asStateFlow()

    suspend fun runAudit(claimId: String, serviceDateIso: String) {
        _uiState.update { it.copy(isLoading = true, errorMessage = null) }
        val bundle = bridge.evaluate(AuditRequestDto(claimId = claimId, serviceDate = serviceDateIso))
        _uiState.update {
            if (bundle.status == "ok") {
                it.copy(
                    isLoading = false,
                    sol = bundle.sol,
                    findings = bundle.findings,
                    activeEvidence = it.activeEvidence?.let { cur ->
                        bundle.findings.firstOrNull { f -> f.id == cur.id }
                    },
                    errorMessage = null,
                )
            } else {
                it.copy(
                    isLoading = false,
                    errorMessage = bundle.error?.message ?: "Audit failed",
                )
            }
        }
    }

    fun openEvidence(finding: EvidenceFindingDto) {
        _uiState.update { it.copy(activeEvidence = finding) }
    }

    fun dismissEvidence() {
        _uiState.update { it.copy(activeEvidence = null) }
    }
}