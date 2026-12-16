namespace Company.Product.Core
{
    using System;
    using static System.Math;
    using Map = System.Collections.Generic.Dictionary<string, int>;

    public interface IShape
    {
        double Area { get; }
        string Name => GetType().Name;
        void Scale(double factor);
    }

    public abstract partial class Shape : IShape, IComparable<Shape>
    {
        protected const double Epsilon = 1e-9;
        public static readonly Shape Empty = new Circle(0);
        private int _version;

        protected Shape() : this(0) { }
        protected Shape(int version) => _version = version;
        ~Shape() { }

        public abstract double Area { get; }
        public int Version { get => _version; private set { _version = value; } }
        public virtual void Scale(double factor) { }
        public int CompareTo(Shape? other) => Area.CompareTo(other?.Area ?? 0);

        public double this[int index] => index * Area;
        public static Shape operator +(Shape a, Shape b) => a;
        public static explicit operator double(Shape shape) => shape.Area;
        public static bool operator ==(Shape? a, Shape? b) => ReferenceEquals(a, b);
        public static bool operator !=(Shape? a, Shape? b) => !(a == b);

        public event EventHandler? Changed;
        public event EventHandler Moved { add { } remove { } }
        void IShape.Scale(double factor) => Scale(factor);
    }

    public sealed class Circle(double radius) : Shape
    {
        public override double Area => PI * radius * radius;
    }

    public readonly record struct Point(int X, int Y)
    {
        public static Point Origin { get; } = new(0, 0);
    }

    public record class Person(string First, string Last)
    {
        public required int Age { get; init; }
    }

    [Flags]
    public enum Permissions : byte
    {
        None = 0,
        Read = 1 << 0,
        Write = 1 << 1,
        All = Read | Write,
    }

    public delegate void Handler<in T>(T item) where T : notnull;

    internal struct Buffer
    {
        public fixed byte Data[16];
    }

    file static class Extensions
    {
        public static int Twice(this int value) => value * 2;
        extern static int Native(int x);
    }
}
