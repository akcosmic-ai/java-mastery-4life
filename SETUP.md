# Setup

Two things are needed to run the Java: a **JDK** and **Maven**. The site needs
neither. Assume nothing is installed and work down this page.

Verified on this machine on 2026-08-10: **Temurin JDK 11.0.31**, **Maven 3.9.9**,
**Git 2.55.0**, Windows 11. Modules 01 to 04 were built and tested against exactly
that.

## What the two things are

- **JDK** (Java Development Kit) contains `javac`, which turns your `.java` text
  into `.class` bytecode, and `java`, the JVM that runs that bytecode. Without a
  JDK, nothing here compiles.
- **Maven** downloads the libraries a project needs, compiles it in the right
  order and runs its tests. Without Maven you would be typing `javac` by hand
  with a long classpath, which is exactly as unpleasant as it sounds.

## Step 1: check what you already have

```bash
java -version
mvn -v
git --version
```

If all three print a version, skip to Step 3.

## Step 2: install what is missing

### Windows

```bash
winget install EclipseAdoptium.Temurin.17.JDK
```

```bash
winget install Apache.Maven
```

Then **close and reopen your terminal**, so it picks up the new PATH, and run the
Step 1 checks again.

If `winget` is not available, download from
[adoptium.net](https://adoptium.net/temurin/releases/) (pick JDK 17, Windows,
x64, `.msi`) and [maven.apache.org](https://maven.apache.org/download.cgi).

### macOS

```bash
brew install --cask temurin17
```

```bash
brew install maven
```

### Linux (Debian or Ubuntu)

```bash
sudo apt update && sudo apt install -y temurin-17-jdk maven
```

If `temurin-17-jdk` is not found, `openjdk-17-jdk` works identically for this
repo.

## Step 3: run the tests

From the **`code`** folder:

```bash
mvn -pl 01-java-foundations test
```

Expect a wall of red the first time. That is correct. Every exercise starts as a
failing test, and making them green is the whole exercise. You should see
messages like `TODO lesson 1.1 - Exercise 1 in EXERCISES.md`.

Run one lesson's tests only:

```bash
mvn -pl 01-java-foundations test -Dtest=Lesson11GreeterTest
```

Print something from a scratch file:

```bash
mvn -q -pl 01-java-foundations test-compile
```

```bash
java -cp 01-java-foundations/target/classes lab.foundations.Playground
```

**The first build needs internet.** Maven downloads its plugins and JUnit once,
into `~/.m2/repository`, and after that it works offline. If the first build fails
with `Cannot access central ... in offline mode`, you are running with `-o`. Drop
that flag.

## Step 4: run the site

No build step, no server, no npm. Open the file:

- **Windows:** `start site\index.html`
- **macOS:** `open site/index.html`
- **Linux:** `xdg-open site/index.html`

Or just double-click `site/index.html` in your file explorer.

If you prefer serving it over HTTP (needed only if you want the phone and laptop
to share one origin on your home network), and you have Node installed:

```bash
npx --yes serve site
```

Python is **not** installed on this machine, so the usual
`python -m http.server` will not work here unless you install Python first.

## About Java 17 versus Java 11

Modules 01 to 04 are compiled with `release 11`, so they run on the JDK 11 you
already have. Nothing in them needs anything newer.

Modules 05 to 09 use Spring Boot 3, which requires **Java 17 or later**. When you
reach module 05, install Temurin 17 as above. It installs alongside JDK 11 and
does not disturb it. To point this repo at 17 for one terminal session:

- **Windows PowerShell:**
  ```bash
  $env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.12.7-hotspot"
  ```
- **macOS or Linux:**
  ```bash
  export JAVA_HOME=$(/usr/libexec/java_home -v 17)
  ```

Adjust the Windows path to whatever version actually got installed. Check with
`ls "C:\Program Files\Eclipse Adoptium"`.

## When something goes wrong

| Symptom | Cause | Fix |
|---|---|---|
| `mvn` not recognised | Maven not on PATH | Reopen the terminal. If still missing, reinstall. |
| `Could not find the selected project in the reactor` | You are not in the `code` folder | `cd` into `code` first. The `-pl` flag is relative to it. |
| `release version 17 not supported` | Maven is using JDK 11 for a module 05+ build | Set `JAVA_HOME` to your JDK 17 as above. |
| `Cannot access central ... offline mode` | `-o` flag, or genuinely no network | Drop `-o` and connect once. |
| Tests fail with `UnsupportedOperationException: TODO` | Working as designed | That is the exercise. Go write the code. |
| Site opens but progress never saves | Browser blocking storage on `file://` | Use the GitHub Pages URL, or `npx serve site`. |
