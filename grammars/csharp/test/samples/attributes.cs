[assembly: System.Reflection.AssemblyVersion("1.0.0")]
[module: System.CLSCompliant(true)]

namespace Attributes;

[Serializable, Obsolete("Use V2", error: false)]
[DebuggerDisplay("{Name}")]
public class Model
{
    [JsonPropertyName("name")]
    [Required, StringLength(100, MinimumLength = 1)]
    public string Name { get; set; } = "";

    [field: NonSerialized]
    public event EventHandler? Updated;

    [return: NotNull]
    public string Format([CallerMemberName] string member = "", params object[] args) => member;

    [Conditional("DEBUG")]
    public void Log<[Marker] T>(in T value, ref int count, out bool done, scoped ref readonly int x)
    {
        done = true;
    }

    [Generic<int>]
    public int Value { [MethodImpl(MethodImplOptions.AggressiveInlining)] get; set; }

    public Func<int, int> Lambda = static (int x) => x;
}
