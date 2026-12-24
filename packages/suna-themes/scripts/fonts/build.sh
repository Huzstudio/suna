#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
package_dir="$(cd "$script_dir/../.." && pwd)"
source_dir="$(mktemp -d "${TMPDIR:-/tmp}/suna-theme-fonts.XXXXXX")"
venv_dir="${source_dir}/venv"
trap 'rm -rf "$source_dir"' EXIT

python3 --version
python3 -m venv "$venv_dir"
"$venv_dir/bin/python" -m pip install --disable-pip-version-check --require-hashes -r "$script_dir/requirements.lock"

flex_archive="$source_dir/GoogleSansFlex-v6.000.zip"
code_archive="$source_dir/GoogleSansCode-v7.001.zip"
curl --fail --location --silent --show-error \
  https://github.com/googlefonts/googlesans-flex/releases/download/v6.000/GoogleSansFlex-v6.000.zip \
  --output "$flex_archive"
curl --fail --location --silent --show-error \
  https://github.com/googlefonts/googlesans-code/releases/download/v7.001/GoogleSansCode-v7.001.zip \
  --output "$code_archive"
printf '%s  %s\n' \
  41495334d1b91f928519fb60be24b08226ad7f6432e4e6dba2c890cba2eded8c "$flex_archive" \
  eebba2a438882396e8530cad6d6cb80182b0afb6e9e0ad07b7340359a53ba2e9 "$code_archive" | shasum -a 256 -c
mkdir "$source_dir/flex" "$source_dir/code"
unzip -q "$flex_archive" -d "$source_dir/flex"
unzip -q "$code_archive" -d "$source_dir/code"
PYTHONHASHSEED=0 "$venv_dir/bin/python" "$script_dir/build.py" \
  "$source_dir/flex/GoogleSansFlex[ROND,SPAC,opsz,slnt,wdth,wght].ttf" \
  "$source_dir/code/GoogleSansCode[MONO,wght].ttf"
"$venv_dir/bin/python" "$script_dir/verify_glyph_coverage.py" \
  --flex "$source_dir/flex/GoogleSansFlex[ROND,SPAC,opsz,slnt,wdth,wght].ttf" \
  --code "$source_dir/code/GoogleSansCode[MONO,wght].ttf"
printf 'Built fonts in %s/assets/fonts\n' "$package_dir"
