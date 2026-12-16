### Localization for the download manager.

## Toolbar

-brand-name =
    { $case ->
       *[nominative] Firefox
        [genitive] Firefoxu
    }
    .gender = masculine

# $count (Number) - The number of downloads.
downloads-title = { $count ->
        [one] One download
       *[other] { $count } downloads
    }

download-button = Download
    .title = Save the file to { -brand-name }
    .accesskey = D

# $user (String) - The name of the user.
# $size (Number) - The file size in megabytes.
download-status =
    Hello, { $user }! You downloaded
    { NUMBER($size, minimumFractionDigits: 2) } MB
    with { -brand-name(case: "genitive") }.

about = About { -brand-name }
help-link = See { help-page.title } for details.
quote-text = Press { "{" } and { "}" } to open a group.
emoji = { "\U01F600" } Have fun!
unread-count = { $unread ->
    [0] No new messages
    [1] One new message
   *[other] { $unread } new messages
}
