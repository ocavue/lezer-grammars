fn void f(){ do { run(); } while (ok); }
fn void repeat()
{
    do AGAIN: { step(); } while (more());
    do { setup(); };
    while (ready) { run(); }
}
fn void move()
{
    gfx::Point bunny;
    do { bunny.position += bunny.speed; } while (active);
}
