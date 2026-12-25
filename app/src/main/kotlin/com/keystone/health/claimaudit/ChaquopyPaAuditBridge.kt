import com.chaquo.python.Python
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.withContext

private val auditJson = Json {
    ignoreUnknownKeys = true
    encodeDefaults = true
}

class ChaquopyPaAuditBridge(
    private val ioDispatcher: CoroutineDispatcher = Dispatchers.IO,
) {
    suspend fun evaluate(request: AuditRequestDto): AuditBundleDto = withContext(ioDispatcher) {
        val py = Python.getInstance()
        val reqStr = auditJson.encodeToString(AuditRequestDto.serializer(), request)
        val respStr = py.getModule("pa_audit.bridge")
            .callAttr("run_audit_json", reqStr)
            .toString()
        auditJson.decodeFromString(AuditBundleDto.serializer(), respStr)
    }
}