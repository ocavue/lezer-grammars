tell application "Notebook"
    tell front document
        set heading to its name
    end tell
    tell me to return heading
end tell
tell application id "org.example.Reader" to get title of window 1
