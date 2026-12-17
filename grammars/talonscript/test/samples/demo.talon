# Review notes in the editor
app.name: Notebook
and title: /Review/i
-
settings():
    key_wait = 8.0
tag(): user.review

# Move between comments
(next | previous) [review] note: user.jump_note()
key(ctrl-alt-n): user.new_note()
page down [<number>]:
    count = number or 1
    key(pagedown)
    repeat(count - 1)

# Annotate the selection
^mark {user.priority}$:
    edit.line_start()
    insert("[{priority}] ")
add note <user.text>:
    user.new_note()
    insert(text)
    key(escape)
