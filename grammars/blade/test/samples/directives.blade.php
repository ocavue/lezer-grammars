@extends('base')
@section('title', 'Team')
@foreach ($users as $user)
  @if (allowed($user, ')'))
    @include('profile', ['user' => $user])
  @elseif ($loop->first)
    @guest Welcome @endguest
  @else
    @continue
  @endif
@endforeach
@for ($i = 0; $i < 2; $i++)
  @custom($i)
@endfor
