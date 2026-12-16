import spock.lang.*

class StackSpec extends Specification {
    @Shared def stack = new Stack()

    def setup() {
        stack.clear()
    }

    @Unroll
    def "pushing #value increases size"() {
        given: "an empty stack"
        def size = stack.size()

        when:
        stack.push(value)

        then:
        stack.size() == size + 1
        noExceptionThrown()

        where:
        value | _
        1     | _
        'a'   | _
    }

    def "maximum of two numbers"() {
        expect:
        Math.max(a, b) == c

        where:
        a | b || c
        1 | 3 || 3
        7 | 4 || 7
    }

    def "mocks"() {
        def subscriber = Mock(Subscriber)

        when:
        publisher.send('hello')

        then:
        1 * subscriber.receive('hello')
        _ * subscriber.status() >> 'ok'
        thrown(IllegalStateException)
    }
}
