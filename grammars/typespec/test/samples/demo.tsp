import "@typespec/http";
using TypeSpec.Http;

@service(#{ title: "Trail guide" })
namespace Trails;

model Trail {
  @key id: string;
  name: string;
  start: {
    lat: float64;
    lon: float64;
  };
}

model Page<T> {
  items: T[];
  next?: url;
}

@route("/trails")
interface Routes {
  @get list(@query limit?: int32): Page<Trail>;
  @get @route("/{id}")
  read(@path id: string): Trail | NotFoundResponse;
}
