#!/usr/bin/env kotlin
import java.io.File

val greeting = "Hello"
println("$greeting, world")

plugins {
    kotlin("jvm") version "2.1.0"
    id("application")
}

dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.9.0")
    testImplementation(kotlin("test"))
}

fun helper() = File(".").listFiles()?.size ?: 0

tasks.named<Test>("test") {
    useJUnitPlatform()
}
