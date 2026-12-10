#!/usr/bin/env bash
# Run the helm apps' headless tests against helm-headless (or BRO_HEADLESS override).
#
#   scripts/run_tests.sh [app] [test-name-filter]
#
# Every <app>/tests/test_*.js runs as
#   helm-headless --width 1280 --height 800 <app> <test>
# with its own BRO_APP_HOME, so no test reads or writes the user's settings
# and no test sees what an earlier one left behind. Exit status 77 is a skip.
#
# A test of a reload is a pair: where tests/before_x.js stands beside
# tests/test_x.js, the run evaluates it first, in the page the app opens with;
# it ends by reloading, and test_x.js runs in the reloaded page (lib/test.js,
# reloadPage).
#
# Environment:
#   HELM_HEADLESS      the helm-headless binary (default: ../helm's build tree)
#   BRO_HEADLESS       override headless binary (also checked if HELM_HEADLESS unset)
#   BRO_TERM_TESTCHILD term's test child; bro's bro_pty_child (beside helm-headless
#                      or in ../bro's build tree) copied under the name
#                      term-testchild, which selects its reporting mode
#   TEST_TIMEOUT       seconds per test (default 180; 1200 under
#                      BRONZE_GC_STRESS)
#   BRONZE_GC_STRESS   set (not 0): every allocation collects, so the run is
#                      many times slower; the perf tests (test_perf*,
#                      *_perf), which assert frame times, skip, and
#                      lib/test.js's waits stretch to match
#   TEST_AOT           set: build each app's scripts ahead of time first
#                      (bro-headless --aot-build, counted as <app>/aot-build)
#                      and run its tests from those modules (--aot), as the
#                      installed app's executable runs them; a module that
#                      does not load fails the test instead of using the JIT
#   VERBOSE            set: print a passing test's console.log lines too
#                      (the timings a perf test reports)
set -u

here=$(cd "$(dirname "$0")/.." && pwd)
only_app=${1:-}
filter=${2:-}
gc_stress=""
[[ -n "${BRONZE_GC_STRESS:-}" && "${BRONZE_GC_STRESS}" != "0" ]] && gc_stress=1
if [ -n "$gc_stress" ]; then timeout_s=${TEST_TIMEOUT:-1200}; else timeout_s=${TEST_TIMEOUT:-180}; fi

exe=""
case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) exe=".exe" ;; esac

headless=${HELM_HEADLESS:-${BRO_HEADLESS:-}}
if [ -z "$headless" ]; then
    for c in "$here/../helm/build/Release/helm-headless$exe" "$here/../helm/build-arm64/helm-headless$exe" \
             "$here/../helm/build-release/helm-headless$exe" "$here/../helm/build/helm-headless$exe" \
             "$(command -v helm-headless 2>/dev/null)" \
             "$here/../bro/build/Release/bro-headless$exe" "$here/../bro/build-release/bro-headless$exe" \
             "$here/../bro/build/bro-headless$exe" "$(command -v bro-headless 2>/dev/null)"; do
        if [ -n "$c" ] && [ -x "$c" ]; then headless=$c; break; fi
    done
fi
if [ -z "$headless" ] || [ ! -x "$headless" ]; then
    echo "run_tests: no helm-headless (set HELM_HEADLESS or BRO_HEADLESS)" >&2
    exit 2
fi
echo "helm-headless: $headless"

work=$(mktemp -d "${TMPDIR:-/tmp}/helmapps-tests.XXXXXX")
trap 'rm -rf "$work"' EXIT

# term's test child: bro_pty_child under a name containing "testchild".
if [ -z "${BRO_TERM_TESTCHILD:-}" ]; then
    src=""
    for pty in "$(dirname "$headless")/bro_pty_child$exe" \
               "$here/../bro/build-arm64-app/bro_pty_child$exe" \
               "$here/../bro/build/Release/bro_pty_child$exe" \
               "$here/../bro/build-release/bro_pty_child$exe" \
               "$here/../bro/build/bro_pty_child$exe"; do
        if [ -x "$pty" ]; then src=$pty; break; fi
    done
    if [ -n "$src" ]; then
        mkdir -p "$work/bin"
        cp "$src" "$work/bin/term-testchild$exe"
        export BRO_TERM_TESTCHILD="$work/bin/term-testchild$exe"
    else
        echo "run_tests: no bro_pty_child found beside helm-headless or in ../bro; tests that need the child skip" >&2
    fi
fi

pass=0; fail=0; skip=0
failed=()
bronze_bin=${BRONZE_BIN:-}
if [ -z "$bronze_bin" ]; then
    for b in "$here/../bronze/build/src/cli/bronze$exe" "$(dirname "$headless")/_deps/bronze-build/src/cli/bronze$exe"; do
        if [ -n "$b" ] && [ -x "$b" ]; then bronze_bin=$b; break; fi
    done
fi
for appdir in "$here"/*/; do
    app=$(basename "$appdir")
    [ -f "$appdir/bro.json" ] || continue
    [ -n "$only_app" ] && [ "$app" != "$only_app" ] && continue
    if [ -n "$bronze_bin" ] && [ -z "$filter" ] && [ -f "$appdir/js/main.js" ]; then
        # A null dereference or an out-of-bounds read the checker proves is a
        # failure; its nan-poison findings (a division that may be by zero, a
        # shift that may reach the sign bit) are warnings, the lint it is, and
        # are shown without failing.
        "$bronze_bin" check "$appdir/js/main.js" --module-root /="$here" > "$work/$app-check.log" 2>&1
        check_rc=$?
        if [ $check_rc -eq 0 ] || grep -q '(0 null-deref, 0 out-of-bounds,' "$work/$app-check.log"; then
            pass=$((pass + 1)); printf '  PASS  %s/bronze-check (0s)\n' "$app"
            if [ $check_rc -ne 0 ] && [ -n "${VERBOSE:-}" ]; then
                grep 'warning:' "$work/$app-check.log" | sed 's/^/        /'
            fi
        else
            fail=$((fail + 1)); failed+=("$app/bronze-check")
            printf '  FAIL  %s/bronze-check\n' "$app"
            cat "$work/$app-check.log" | sed 's/^/        /'
        fi
    fi
    aot_args=()
    if [ -n "${TEST_AOT:-}" ]; then
        aotdir="$work/aot/$app"
        mkdir -p "$aotdir"
        start=$(date +%s)
        if "$headless" "${appdir%/}" --aot-build "$aotdir" > "$work/$app-aot-build.log" 2>&1; then
            pass=$((pass + 1)); printf '  PASS  %s/aot-build (%ss)\n' "$app" "$(( $(date +%s) - start ))"
            aot_args=(--aot "$aotdir")
        else
            fail=$((fail + 1)); failed+=("$app/aot-build")
            printf '  FAIL  %s/aot-build\n' "$app"
            tail -25 "$work/$app-aot-build.log" | sed 's/^/        /'
            continue
        fi
    fi
    for t in "$appdir"tests/test_*.js; do
        [ -f "$t" ] || continue
        name=$(basename "$t" .js)
        [ -n "$filter" ] && [[ "$name" != *"$filter"* ]] && continue
        # A frame-time budget measures the collector at every allocation, not the app.
        if [ -n "$gc_stress" ] && [[ "$name" == test_perf* || "$name" == *_perf ]]; then
            skip=$((skip + 1)); printf '  SKIP  %s/%s: frame budgets mean nothing under BRONZE_GC_STRESS\n' "$app" "$name"
            continue
        fi
        home="$work/home/$app-$name"
        mkdir -p "$home"
        log="$work/$app-$name.log"
        before_args=()
        before="before_${name#test_}.js"
        [ -f "$appdir"tests/"$before" ] && before_args=(-e "await import('/app/tests/$before')")
        start=$(date +%s)
        # The run grants the app what its bro.json declares, as a user who
        # allowed every prompt would, so a test exercises the app as it runs;
        # what it did not declare stays refused, as it would for the user.
        # `env` too: a test reads its own knobs and hands a restarted app its
        # expectations through the environment (MUSIC_EXPECT, IV_SHOTS,
        # *_PERF_*), which an app without `env` does not see.
        # The XDG data home is apart from the app's own data dir
        # (BRO_APP_HOME/data): bro's install roots live under the former, and
        # an app may not write a folder holding them.
        XDG_DATA_HOME="$home/xdg-data" BRO_APP_HOME="$home" timeout "$timeout_s" "$headless" "${aot_args[@]+"${aot_args[@]}"}" --grant declared,env --width 1280 --height 800 "${appdir%/}" "${before_args[@]+"${before_args[@]}"}" "$t" > "$log" 2>&1
        rc=$?
        secs=$(( $(date +%s) - start ))
        if [ $rc -eq 0 ]; then
            pass=$((pass + 1)); printf '  PASS  %s/%s (%ss)\n' "$app" "$name" "$secs"
            # The test's own console.log lines (timings, counts) on request.
            [ -n "${VERBOSE:-}" ] && grep -a '^\[INFO\]  ' "$log" | sed 's/^\[INFO\]  /        /'
        elif [ $rc -eq 77 ]; then
            skip=$((skip + 1)); printf '  SKIP  %s/%s: %s\n' "$app" "$name" "$(grep -i skip "$log" | tail -1)"
        else
            fail=$((fail + 1)); failed+=("$app/$name")
            printf '  FAIL  %s/%s (rc=%s, %ss)\n' "$app" "$name" "$rc" "$secs"
            tail -25 "$log" | sed 's/^/        /'
        fi
    done
done

echo "────────────────────────────────────"
echo "  $((pass + fail + skip)) tests: $pass passed, $fail failed, $skip skipped"
for f in "${failed[@]+"${failed[@]}"}"; do echo "    - $f"; done
[ $fail -eq 0 ]
