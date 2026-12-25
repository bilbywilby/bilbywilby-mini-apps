plugins {
    kotlin("jvm") version "1.9.23"
    test("junit") version "4.13.2"
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.jetbrains.kotlin:kotlin-stdlib")
    testImplementation("junit:junit:4.13.2")
}

tasks.register<DefaultTask>("verifyGoldenFixturesManifest") {
    val repoRoot = rootProject.projectDir.toPath()
    val fixturesDir = repoRoot.resolve("tests/fixtures")
    val resourcesFixturesDir = project.projectDir.toPath().resolve("src/test/resources/fixtures")
    val manifestFile = fixturesDir.resolve("FIXTURES.sha256").toFile()

    inputs.dir(fixturesDir.toFile())
    inputs.dir(resourcesFixturesDir.toFile())

    doLast {
        require(manifestFile.isFile) { "Missing manifest: ${manifestFile.absolutePath}" }
        val lineRegex = Regex("""^([0-9a-f]{64})  ([A-Za-z0-9._-]+)$""")
        val entries = manifestFile.readLines(Charsets.UTF_8)
            .filter { it.isNotBlank() }
            .map { line ->
                val m = lineRegex.matchEntire(line)
                    ?: throw GradleException("Malformed manifest line: $line")
                m.groupValues[1] to m.groupValues[2]
            }

        val names = entries.map { it.second }
        check(names == names.sorted()) { "FIXTURES.sha256 must be sorted in byte order" }

        fun sha256Hex(file: java.io.File): String {
            val digest = MessageDigest.getInstance("SHA-256")
            file.inputStream().use { input ->
                val buf = ByteArray(65536)
                while (true) {
                    val n = input.read(buf)
                    if (n <= 0) break
                    digest.update(buf, 0, n)
                }
            }
            return digest.digest().joinToString("") { "%02x".format(it) }
        }

        val expectedMap = entries.toMap()
        listOf(fixturesDir.toFile(), resourcesFixturesDir.toFile()).forEach { dir ->
            check(dir.isDirectory) { "Missing fixtures directory: ${dir.absolutePath}" }
            val actualFiles = dir.listFiles()
                ?.filter { it.isFile && it.name != "FIXTURES.sha256" }
                ?.map { it.name }
                ?.sorted()
                ?: emptyList()
            check(actualFiles == names.sorted()) {
                "Fixture set mismatch in ${dir.path}: $actualFiles vs ${names.sorted()}"
            }
            expectedMap.forEach { (expectedHex, fileName) ->
                val target = dir.resolve(fileName)
                val actualHex = sha256Hex(target)
                check(MessageDigest.isEqual(actualHex.toByteArray(), expectedHex.toByteArray())) {
                    "SHA-256 mismatch for ${target.path}: expected $expectedHex, got $actualHex"
                }
            }
        }
    }
}

tasks.withType<Test>().configureEach {
    dependsOn(verifyGoldenFixturesManifest)
}