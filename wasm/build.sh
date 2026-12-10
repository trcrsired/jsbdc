#!/bin/sh
# Build docs/shuffle.wasm from wasm/shuffle.cpp with fast_io::algorithms::shuffle.
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
CONFIG=${JSBDC_WASM_CONFIG:-$HOME/cfgs/wasm32-wasip1-noeh-nomtg.cfg}
CXX=${CXX:-clang++}

if [ ! -f "$CONFIG" ]; then
	echo "error: wasm config not found: $CONFIG" >&2
	echo "set JSBDC_WASM_CONFIG to your wasm32-wasip1 --config file" >&2
	exit 1
fi

"$CXX" -flto=thin -O3 -s -fherbceptions -lherbceptions \
	-fno-exceptions -fno-rtti \
	-fno-unwind-tables -fno-asynchronous-unwind-tables -fno-ident \
	--config="$CONFIG" \
	-nostartfiles -Wl,--no-entry \
	-Wl,--export=__wasm_call_ctors \
	-Wl,--export=shuffle_permutation \
	-Wl,--export=shuffle_permutation_ptr \
	-Wl,--export=shuffle_permutation_len \
	-o "$ROOT/docs/shuffle.wasm" \
	"$ROOT/wasm/shuffle.cpp"

ls -l "$ROOT/docs/shuffle.wasm"
