annotation Audit
end

macro access(name)
  @[Audit]
  def {{name.id}}
    {% if flag?(:debug) %}
      puts {{name.stringify}}
    {% end %}
    @data[{{name}}]
  end
end
