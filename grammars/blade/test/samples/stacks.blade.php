@pushOnce('scripts')
  <script src="/app.js"></script>
@endPushOnce
{{ $afterPush }}
@prependOnce('styles', 'base')
  <link rel="stylesheet" href="/base.css">
@endPrependOnce
{{ $afterPrepend }}
