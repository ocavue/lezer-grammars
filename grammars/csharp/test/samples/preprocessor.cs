#nullable enable
#define TRACE_ON
#undef LEGACY
// A normal line comment
/* A block
   comment */
using System;

namespace Preprocessor;

#region Helpers
/// <summary>
/// Adds two numbers. See <see cref="Math"/>.
/// </summary>
/// <param name="a">The first number.</param>
public static class Helpers
{
#if DEBUG && !RELEASE
    public const string Mode = "debug";
#elif RELEASE
    public const string Mode = "release";
#else
    public const string Mode = "other";
#endif

#pragma warning disable CS0168, CS0219
    public static int Add(int a, int b) => a + b; // trailing comment
#pragma warning restore CS0168

#line 200 "Generated.cs"
#line default
#warning This is a warning
#error This is an error
}
#endregion
