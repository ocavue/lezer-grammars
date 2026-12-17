<x-layout>
  <x-slot:title>Reading list</x-slot:title>
  <h1>{{ $reader->name }}</h1>
  @auth
    <form method="post" action="/books">
      @csrf
      <input name="title" required>
      <button>Add book</button>
    </form>
  @endauth
  <ul>
    @forelse ($books as $book)
      <li>
        <a href="{{ route('books.show', $book) }}">{{ $book->title }}</a>
        @if ($book->finished)
          <strong>Read</strong>
        @endif
      </li>
    @empty
      <li>No books yet.</li>
    @endforelse
  </ul>
</x-layout>
