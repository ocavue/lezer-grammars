@php (new Foo())->run(); @endphp
@php ($callbacks)[0](); @endphp
@php ($service)?->fetch()->run(); @endphp
@php ($type)::make(); @endphp
@php ($a) + @intval($b); @endphp
@php ($callbacks)
    [1]('@endphp'); // @endphp
@endphp
@php($x=1); @@endphp
@php($x=1); @verbatim @endphp @endverbatim
@php($x=1); {{-- @endphp --}}
@php($x=1); {{ '@endphp' }}
@php($x=1); @if($x) @php ($callback)(); @endphp @endif
