export type DiffKind = 'add' | 'remove' | 'same';
export type DiffFile = { name: string; lines: readonly { kind: DiffKind; text: string }[] };

const file = (name: string, source: string): DiffFile => ({
  name,
  lines: source
    .replace(/^\n|\n$/g, '')
    .split('\n')
    .map((line) => ({
      kind: line[0] === '+' ? 'add' : line[0] === '-' ? 'remove' : 'same',
      text: line.slice(1),
    })),
});

/**
 * The staged diff on the wall behind the hero: the same Kotlin change as the
 * first demo sample, one file per bullet of its commit message. Keep lines
 * under 50 characters so three columns fit side by side.
 */
export const SCENE_FILES: readonly DiffFile[] = [
  file(
    'SseReader.kt',
    `
 class SseReader(private val source: Source) {
   private val buffer = StringBuilder()
 
   fun readEvents(): Eof {
     while (true) {
       val line = source.readUtf8Line()
-      if (line == null) {
-        throw StreamException("unexpected end")
-      }
+      if (line == null) return onEnd()
       if (line.isBlank()) continue
-      if (line == "[DONE]") return Eof.Complete
+      if (line == DONE) {
+        return Eof.Complete(buffer.toString())
+      }
       buffer.append(parse(line))
     }
   }
 
+  private fun onEnd(): Eof {
+    if (buffer.isNotEmpty()) {
+      return Eof.Recoverable(buffer.toString())
+    }
+    throw StreamException("ended before content")
+  }
+
   private fun parse(line: String): String {
-    return json.parse(line.substring(6))
+    val data = line.removePrefix("data: ")
+    return json.parse(data).delta
   }
 }
`
  ),
  file(
    'BaseUrlValidator.kt',
    `
 object BaseUrlValidator {
+  private val SCHEMES = setOf("http", "https")
+
   fun check(raw: String): Result {
-    val url = URL(raw)
-    return Result.Ok(url)
+    val url = raw.trim().toHttpUrlOrNull()
+      ?: return ConfigError.BadBaseUrl(raw)
+    if (url.scheme !in SCHEMES) {
+      return ConfigError.BadScheme(url.scheme)
+    }
+    return Result.Ok(url)
   }
 
   fun explain(error: Throwable): Failure {
     return when (error) {
-      is MalformedURLException -> ServerError(502)
-      is UnknownHostException -> ServerError(502)
+      is ConfigError -> Failure.Config(error)
+      is UnknownHostException -> Failure.Config(
+        "Check the base URL in Settings"
+      )
       is SocketTimeoutException -> Failure.Timeout
       else -> Failure.Unknown(error)
     }
   }
 
-  fun isLocal(url: URL) = url.host == "localhost"
+  fun isLocal(url: HttpUrl): Boolean {
+    return url.host in LOCAL_HOSTS
+  }
 }
`
  ),
  file(
    'SseReaderTest.kt',
    `
 class SseReaderTest {
   @Test
   fun readsACompleteStream() {
     val eof = reader("complete.sse").readEvents()
-    assertTrue(eof is Eof.Complete)
+    assertEquals(Eof.Complete(EXPECTED), eof)
   }
 
+  @Test
+  fun keepsTextFromATruncatedStream() {
+    val eof = reader("truncated.sse").readEvents()
+    assertIs<Eof.Recoverable>(eof)
+    assertEquals(PARTIAL, eof.text)
+  }
+
+  @Test
+  fun rejectsABinaryOnlyStream() {
+    assertFailsWith<StreamException> {
+      reader("binary-only.sse").readEvents()
+    }
+  }
 
-  private fun reader(name: String) =
-    SseReader(File("src/test/$name").source())
+  private fun reader(fixture: String) =
+    SseReader(fixtures.open(fixture))
 }
`
  ),
];
