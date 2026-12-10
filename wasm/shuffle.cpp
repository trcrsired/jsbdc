// jsbdc shuffle core.
//
// Build with wasm/build.sh. Fills 0..n-1 and shuffles it with
// fast_io::algorithms::shuffle (Fisher-Yates over fast_io's white-hole entropy
// engine), then exposes the permutation to the PWA.
#include <cstddef>
#include <cstdint>

#include <fast_io.h>
#include <fast_io_dsal/vector.h>

namespace
{

inline constexpr ::std::size_t shuffle_capacity{1u << 20};

inline ::fast_io::vector<::std::uint_least32_t> shuffle_buffer;
inline ::std::size_t shuffle_length{};
// One engine for the lifetime of the module so the entropy stream continues.
inline ::fast_io::ibuf_white_hole_engine shuffle_engine;

} // namespace

extern "C"
{

[[__gnu__::__visibility__("default")]] ::std::size_t
shuffle_permutation(::std::size_t n) noexcept
{
	if (n > shuffle_capacity)
	{
		n = shuffle_capacity;
	}
	shuffle_length = n;
	if (n == 0)
	{
		return 0;
	}
	shuffle_buffer.resize(n);
	for (::std::size_t i{}; i != n; ++i)
	{
		shuffle_buffer[i] = static_cast<::std::uint_least32_t>(i);
	}
	try
	{
		::fast_io::algorithms::shuffle(shuffle_buffer, shuffle_engine);
	}
	catch throws(::std::error)
	{
		// Keep the identity permutation if the host entropy source fails.
	}
	return shuffle_length;
}

[[__gnu__::__visibility__("default")]] ::std::uint_least32_t *
shuffle_permutation_ptr() noexcept
{
	return shuffle_buffer.data();
}

[[__gnu__::__visibility__("default")]] ::std::size_t
shuffle_permutation_len() noexcept
{
	return shuffle_length;
}

}
