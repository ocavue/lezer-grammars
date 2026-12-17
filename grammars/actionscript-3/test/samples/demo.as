package gallery {
    import flash.display.Sprite;
    import flash.events.Event;

    [Event(name="change", type="flash.events.Event")]
    public class Album extends Sprite {
        private const titles:Vector.<String> = new Vector.<String>();
        private var current:int = -1;

        public function Album(feed:XML) {
            for each (var photo:XML in feed..photo) {
                titles.push(String(photo.@title));
            }
        }

        public function next():void {
            if (!titles.length) return;
            current = (current + 1) % titles.length;
            dispatchEvent(new Event(Event.CHANGE));
        }

        public function get title():String {
            return current < 0 ? "" : titles[current];
        }
    }
}
